using NotesApi.Models.Entities;
using NotesApi.Models.Requests;

namespace NotesApi.Services;

public interface INoteService
{
    public Task<Note> CreateNote(CreateNoteRequest request, User user, Category? category, string? imagePath = null);

    public Task<Note> UpdateNote(EditNoteRequest request, Note note, Category? category, string? imagePath);
    public List<Note> GetAllNotes(string? search, string? lastNoteId, int noNotes, User user);
    public Note? GetById(string id);
    public List<Note> GetNotesByCategory(string? categoryName, string? lastNoteId, int noNotes, User user);
    public Task DeleteNote(Note note);

}