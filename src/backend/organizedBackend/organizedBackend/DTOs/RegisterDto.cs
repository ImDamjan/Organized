using System.ComponentModel.DataAnnotations;

namespace organizedBackend.DTOs
{
    public class RegisterDto
    {
        public string Ime { get; set; }
        public string Prezime { get; set; }
        public string Adresa { get; set; }
        public string Telefon { get; set; }
        public string Drzava { get; set; }
        public string Grad { get; set; }

        [EmailAddress(ErrorMessage = "Email nije validan.")]
        public string Email { get; set; }
        public string Password { get; set; }
        public string Profilna { get; set; }
        public bool IsPosetilac { get; set; }
    }

}
