using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NotesApi.Models.DataTransferObjects;
using NotesApi.Models.Entities;
using NotesApi.Services;

namespace NotesApi.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CategoriesController(
    ICurrentUser currentUser,
    ICategoryService categoryService
) : ControllerBase
{

    [HttpGet]
    public IActionResult GetAll()
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        var categories = categoryService.GetAll(user.Id);
        var data = categories.Select(CategoryToDTO).ToList();
        return Ok(data);
    }

    private static CategoryDTO CategoryToDTO(Category category) {
        return new CategoryDTO
        {
            Id = category.Id.ToString(),
            Name = category.Name,
            Color = category.Color,
        };  
    }

}