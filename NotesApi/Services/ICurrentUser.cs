using NotesApi.Models.Entities;

namespace NotesApi.Services;

public interface ICurrentUser
{
    public User? GetUser();
}