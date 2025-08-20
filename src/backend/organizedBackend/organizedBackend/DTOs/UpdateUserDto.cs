using System.ComponentModel.DataAnnotations;

namespace organizedBackend.DTOs
{
    public class UpdateUserDto
    {
        [Required]
        public string Ime { get; set; } = string.Empty;

        [Required]
        public string Prezime { get; set; } = string.Empty;

        [Required]
        [Phone(ErrorMessage = "Invalid phone number format.")]
        public string Telefon { get; set; } = string.Empty;
    }
}