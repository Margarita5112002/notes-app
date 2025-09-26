using NotesApi.Models.Entities;
using NotesApi.Models.Requests;

namespace NotesApi.Services;

public interface INoteService
{
    public Task<Note> CreateNote(CreateNoteRequest request, User user, Category? category);
}