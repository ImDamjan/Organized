using System.ComponentModel.DataAnnotations;

namespace organizedBackend.DTOs
{
    public class CreateTicketTypeDto
    {
        [Required(ErrorMessage = "Naziv tipa karte je obavezan.")]
        public string Naziv { get; set; } = string.Empty;

        [Required(ErrorMessage = "Cena je obavezna.")]
        [Range(0, double.MaxValue, ErrorMessage = "Cena mora biti pozitivan broj.")]
        public decimal Cena { get; set; }

        public string Opis { get; set; } = string.Empty;

        [Required(ErrorMessage = "EventId je obavezan.")]
        public string EventId { get; set; } = string.Empty;

        [Required(ErrorMessage = "Maksimalna količina je obavezna.")]
        [Range(1, int.MaxValue, ErrorMessage = "Maksimalna količina mora biti pozitivan broj.")]
        public int MaxKolicina { get; set; }
    }
}
