using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NotesApi.Data;
using NotesApi.Models;
using NotesApi.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 10 * 1024 * 1024;
});

builder.Services.AddHttpContextAccessor();
builder.Services
    .AddDbContext<ApplicationDbContext>(options =>
    {
        options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection"));
        
        if (builder.Environment.IsDevelopment())
        {
            options.AddInterceptors(new DatabaseRequestCounterInterceptor());
        }
        
    });

builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();
builder.Services.AddScoped<INoteService, NoteService>();
builder.Services.AddScoped<IImageService, ImageService>();

var jwtsettings = builder.Configuration.GetSection("JwtSettings").Get<JwtSettings>();
var tokenValidationParameters = new TokenValidationParameters
{
    ValidateAudience = true,
    ValidAudience = jwtsettings?.Audience,
    ValidateIssuer = true,
    ValidIssuer = jwtsettings?.Issuer,
    ValidateLifetime = true,
    IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtsettings!.Token)
            ),
    ValidateIssuerSigningKey = true,
    ClockSkew = TimeSpan.Zero
};
builder.Services.AddSingleton(tokenValidationParameters);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.SaveToken = true;
        options.TokenValidationParameters = tokenValidationParameters;
    });

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var allowOrigins = builder.Configuration.GetValue<string>("AllowOrigins")!.Split(",");
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(allowOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapGet("/api/db-stats", () => new
    {
        TotalDatabaseRequests = DatabaseRequestCounterInterceptor.RequestCount
    });

    app.MapGet("/api/db-stats/reset", () =>
    {
        DatabaseRequestCounterInterceptor.Reset();
        return "Counter reset";
    });
}

app.UseHttpsRedirection();

app.UseCors();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.UseStaticFiles();

app.MapFallbackToFile("index.html");

app.Run();
