using NotesApi.Data;
using NotesApi.Models.Entities;
using NotesApi.Models.Requests;

namespace NotesApi.Services;

public class NoteService(
    ApplicationDbContext context
) : INoteService
{
    public async Task<Note> CreateNote(CreateNoteRequest request, User user, Category? category)
    {
        var note = new Note
        {
            Title = request.Title,
            Content = request.Content,
            CategoryId = category?.Id,
            UserId = user.Id,
            CreatedOn = DateTime.UtcNow,
            UpdatedOn = DateTime.UtcNow
        };

        context.Notes.Add(note);
        await context.SaveChangesAsync();
        return note;
    }
}