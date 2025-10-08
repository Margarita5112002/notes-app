namespace NotesApi.Models.DataTransferObjects;

public class NoteDTO
{
    public required string Id { get; set; }
    public string? Title { get; set; }
    public required string Content { get; set; }
    public bool IsPrivate { get; set; } = true;
    public CategoryDTO? Category { get; set; } = null;
    public UserDTO? User { get; set; } = null;
    public string? ImagePath { get; set; } = null;
    public DateTime CreatedOn { get; set; }
    public DateTime UpdatedOn { get; set; }
}