using Microsoft.EntityFrameworkCore;
using NotesApi.Data;
using NotesApi.Models.Entities;
using NotesApi.Models.Requests;

namespace NotesApi.Services;

public class NoteService(
    ApplicationDbContext context
) : INoteService
{
    public async Task<Note> CreateNote(CreateNoteRequest request, User user, Category? category, string? imagePath = null)
    {
        var now = DateTime.UtcNow;
        var note = new Note
        {
            Title = request.Title,
            Content = request.Content,
            CategoryId = category?.Id,
            UserId = user.Id,
            CreatedOn = now,
            UpdatedOn = now,
            ImagePath = imagePath,
            IsPrivate = request.IsPrivate,
        };

        context.Notes.Add(note);
        await context.SaveChangesAsync();
        return note;
    }

    public async Task<Note> UpdateNote(EditNoteRequest request, Note note, Category? category, string? imagePath = null)
    {
        var now = DateTime.UtcNow;

        note.Title = request.Title;
        note.Content = request.Content;
        note.CategoryId = category?.Id;
        note.UpdatedOn = now;
        note.ImagePath = imagePath;
        note.IsPrivate = request.IsPrivate;

        await context.SaveChangesAsync();
        return note;
    }

    public List<Note> GetAllNotes(string? search, string? lastNoteId, int noNotes, User user)
    {
        noNotes = Math.Clamp(noNotes, 1, 30);
        Note? lastNode = null;
        if (lastNoteId != null) lastNode = GetById(lastNoteId);

        var query = context.Notes.AsQueryable();
        if (lastNode != null)
        {
            query = query.Where(x => x.CreatedOn < lastNode.CreatedOn);
        }
        if (!string.IsNullOrEmpty(search))
        {
            query = query.Where(x =>
                (x.Title != null && x.Title.Contains(search)) ||
                x.Content.Contains(search));
        }
        return query
            .Where(x => x.UserId == user.Id)
            .OrderByDescending(x => x.CreatedOn)
            .Take(noNotes)
            .Include(n => n.Category)
            .ToList();
    }

    public List<Note> GetNotesByCategory(string? categoryName, string? lastNoteId, int noNotes, User user)
    {
        noNotes = Math.Clamp(noNotes, 1, 30);
        Note? lastNode = null;
        if (lastNoteId != null) lastNode = GetById(lastNoteId);

        var query = context.Notes.AsQueryable();
        if (lastNode != null)
        {
            query = query.Where(x => x.CreatedOn < lastNode.CreatedOn);
        }
        return query
            .Include(n => n.Category)
            .Where(x => x.UserId == user.Id)
            .Where(x => (categoryName == null) ? x.Category == null : 
                x.Category != null && x.Category.Name == categoryName)
            .OrderByDescending(x => x.CreatedOn)
            .Take(noNotes)
            .ToList();
    }

    public Note? GetById(string id)
    {
        return context.Notes
            .Include(x => x.User)
            .Include(n => n.Category)
            .FirstOrDefault(x => x.Id.ToString() == id);
    }

    public async Task DeleteNote(Note note)
    {
        context.Notes.Remove(note);
        await context.SaveChangesAsync();
    }
}