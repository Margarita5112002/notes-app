using NotesApi.Data;
using NotesApi.Models.Entities;

namespace NotesApi.Services;

public class CategoryService(
    ApplicationDbContext context
) : ICategoryService
{
    public async Task<Category> CreateCategoryAsync(string name, string? color, Guid userId)
    {
        if (string.IsNullOrEmpty(name))
        {
            throw new Exception("Category name cannot be empty");
        }

        if (string.IsNullOrEmpty(color)) color = "#fff";
        var category = new Category
        {
            Name = name,
            Color = color,
            UserId = userId
        };
        context.Categories.Add(category);
        await context.SaveChangesAsync();
        return category;
    }
    public Category? GetById(string id)
    {
        return context.Categories
            .FirstOrDefault(c => c.Id.ToString() == id);
    }

    public List<Category> GetAll(Guid userid)
    {
        return context.Categories.Where(c => c.UserId == userid).ToList();
    }
}