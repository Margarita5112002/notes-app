using NotesApi.Models.Entities;

namespace NotesApi.Services;

public interface ICategoryService
{
    public Task<Category> CreateCategoryAsync(string name, string? color, Guid userId);
    public Category? GetById(string id);
    public List<Category> GetAll(Guid userid);
}