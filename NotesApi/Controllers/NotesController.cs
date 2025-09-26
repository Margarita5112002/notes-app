using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NotesApi.Models.DataTransferObjects;
using NotesApi.Models.Entities;
using NotesApi.Models.Requests;
using NotesApi.Services;

namespace NotesApi.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class NotesController(
    ICurrentUser currentUser,
    ICategoryService categoryService,
    INoteService noteService
) : ControllerBase
{

    [HttpPost]
    public async Task<IActionResult> CreateNote([FromBody] CreateNoteRequest request)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        Category? category = null;
        if (!string.IsNullOrEmpty(request.CategoryId))
        {
            category = categoryService.GetById(request.CategoryId);
            if (category == null) return BadRequest("Couldn't find category");
            if (category.UserId != user.Id)
                return BadRequest();
        }
        else if (!string.IsNullOrEmpty(request.CategoryName))
        {
            category = await categoryService.CreateCategoryAsync(
                request.CategoryName,
                request.CategoryColor,
                user.Id
            );
        }

        var note = await noteService.CreateNote(request, user, category);

        return Ok(NoteToDTO(note));
    }

    [HttpGet]
    public IActionResult GetNotesPagination([FromQuery] string? lastNote, int noNotes)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        var notes = noteService.GetAllNotes(lastNote, noNotes, user);
        return Ok(notes.Select(NoteToDTO));
    }

    private static NoteDTO NoteToDTO(Note note)
    {
        return new NoteDTO
        {
            Id = note.Id.ToString(),
            Title = note.Title,
            Content = note.Content,
            Category = CategoryToDTO(note.Category),
            CreatedOn = note.CreatedOn,
            UpdatedOn = note.UpdatedOn,
        };
    }

    private static CategoryDTO? CategoryToDTO(Category? category) {
        if (category == null) return null;
        return new CategoryDTO
        {
            Id = category.Id.ToString(),
            Name = category.Name,
            Color = category.Color,
        };  
    }

}