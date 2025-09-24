using Microsoft.AspNetCore.Mvc;
using NotesApi.Models.Requests;
using NotesApi.Services;

namespace NotesApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(
    IUserService userService
) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult> RegisterUser([FromBody] RegisterRequest request)
    {
        var existUsername = userService.GetUserByUsername(request.Username ?? "");
        var existEmail = userService.GetUserByEmail(request.Email ?? "");

        if (existUsername != null || existEmail != null)
        {
            var title = existUsername != null && existEmail != null ?
                "Username and email are already used by another user" :
                (existEmail != null) ? "Email is already used by another user" :
                "Username is already used by another user";

            var detail = existUsername != null && existEmail != null ?
                $"The username '{request.Username}' is already in use. The email '{request.Email}' is already in use" :
                (existEmail != null) ? "The email '{request.Email}' is already in use" :
                "The username '{request.Username}' is already in use";

            return Problem(
                title: title,
                detail: detail,
                instance: HttpContext.Request.Path,
                statusCode: StatusCodes.Status409Conflict
            );
        }

        var user = await userService.CreateUser(request);

        return Created();
    }
}