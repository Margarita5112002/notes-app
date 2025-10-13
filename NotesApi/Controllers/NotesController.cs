using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.Features;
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
    INoteService noteService,
    IImageService imageService
) : ControllerBase
{

    [HttpPost]
    public async Task<IActionResult> CreateNote([FromForm] CreateNoteRequest request, CancellationToken cancellationToken)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        if (!Request.HasFormContentType)
        {
            return BadRequest("Doesn't use a form request");
        }

        Category? category = null;
        if (!string.IsNullOrEmpty(request.CategoryId))
        {
            category = categoryService.GetById(request.CategoryId);
            if (category == null) return BadRequest("Couldn't find category");
            if (category.UserId != user.Id) return BadRequest();
        }
        else if (!string.IsNullOrEmpty(request.CategoryName))
        {
            category = await categoryService.CreateCategoryAsync(
                request.CategoryName,
                request.CategoryColor,
                user.Id
            );
        }

        string? imagePath = null;
        if (request.Image != null)
        {
            var errors = imageService.ValidateImage(request.Image);
            if (errors.Count > 0)
            {
                return Problem(
                    title: "Error uploading image",
                    detail: "Error validating image",
                    instance: HttpContext.Request.Path,
                    statusCode: StatusCodes.Status400BadRequest,
                    extensions: new Dictionary<string, object?>
                    {
                        { "Image", errors }
                    }
                );
            }
            imagePath = await imageService.UploadImage(request.Image, cancellationToken);
        }

        var note = await noteService.CreateNote(request, user, category, imagePath);

        return CreatedAtAction(nameof(GetNoteById), new { id = note.Id }, NoteToDTO(note));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateNote(string id, [FromForm] EditNoteRequest request, CancellationToken cancellationToken)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        var note = noteService.GetById(id);
        if (note == null) return NotFound();
        if (note.UserId != user.Id) return Unauthorized();

        Category? category = null;
        if (!string.IsNullOrEmpty(request.CategoryId))
        {
            category = categoryService.GetById(request.CategoryId);
            if (category == null) return BadRequest("Couldn't find category");
            if (category.UserId != user.Id) return BadRequest();
        }
        else if (!string.IsNullOrEmpty(request.CategoryName))
        {
            category = await categoryService.CreateCategoryAsync(
                request.CategoryName,
                request.CategoryColor,
                user.Id
            );
        }

        string? imagePath = request.DeleteImage ? null : note.ImagePath;
        if (note.ImagePath != null &&
            (request.ChangeImage != null || request.DeleteImage))
        {
            try
            {
                imageService.DeleteFile(note.ImagePath);
            }
            catch
            {
                return Problem(
                    detail: "Error deleting image",
                    instance: HttpContext.Request.Path,
                    statusCode: StatusCodes.Status500InternalServerError
                );
            }
        }

        if (request.ChangeImage != null)
        {
            var errors = imageService.ValidateImage(request.ChangeImage);
            if (errors.Count > 0)
            {
                return Problem(
                    title: "Error uploading image",
                    detail: "Error validating image",
                    instance: HttpContext.Request.Path,
                    statusCode: StatusCodes.Status400BadRequest,
                    extensions: new Dictionary<string, object?>
                    {
                        { "Image", errors }
                    }
                );
            }
            imagePath = await imageService.UploadImage(request.ChangeImage, cancellationToken);
        }

        await noteService.UpdateNote(request, note, category, imagePath);
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteNote(string id)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        var note = noteService.GetById(id);
        if (note == null) return NotFound();
        if (note.UserId != user.Id) return Unauthorized();

        if (note.ImagePath != null)
        {
            try
            {
                imageService.DeleteFile(note.ImagePath);
            }
            catch
            {
                return Problem(
                    detail: "Error deleting image",
                    instance: HttpContext.Request.Path,
                    statusCode: StatusCodes.Status500InternalServerError
                );
            }
        }

        await noteService.DeleteNote(note);
        return NoContent();
    }

    [HttpGet]
    public IActionResult GetNotesPagination([FromQuery] string? lastNote, int noNotes, string? search, string? category, bool noCategory)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        List<Note> notes = [];
        if(noCategory)
        {
            notes = noteService.GetNotesByCategory(null, lastNote, noNotes, user);
        } else if (!string.IsNullOrEmpty(category))
        {
            notes = noteService.GetNotesByCategory(category, lastNote, noNotes, user);
        }
        else
        {
            notes = noteService.GetAllNotes(search, lastNote, noNotes, user);
        }

        return Ok(notes.Select(NoteToDTO));
    }

    [HttpGet("{id}")]
    public IActionResult GetNoteById(string id)
    {
        var user = currentUser.GetUser();
        if (user == null) return Unauthorized();

        var note = noteService.GetById(id);
        if (note == null) return NotFound();
        if (note.UserId != user.Id && note.IsPrivate) return Unauthorized();
        return Ok(NoteToDTO(note));
    }

    private static UserDTO? UserToDTO(User? user)
    {
        if (user == null) return null;
        return new UserDTO
        {
            Username = user.Username ?? "",
        };
    }

    private static NoteDTO NoteToDTO(Note note)
    {
        return new NoteDTO
        {
            Id = note.Id.ToString(),
            Title = note.Title,
            Content = note.Content,
            Category = CategoryToDTO(note.Category),
            User = UserToDTO(note.User),
            CreatedOn = note.CreatedOn,
            UpdatedOn = note.UpdatedOn,
            ImagePath = note.ImagePath,
            IsPrivate = note.IsPrivate
        };
    }

    private static CategoryDTO? CategoryToDTO(Category? category)
    {
        if (category == null) return null;
        return new CategoryDTO
        {
            Id = category.Id.ToString(),
            Name = category.Name,
            Color = category.Color,
        };
    }

}