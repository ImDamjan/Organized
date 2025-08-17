using System.ComponentModel.DataAnnotations;

namespace organizedBackend.DTOs
{
    public class WalletAmountDto
    {
        [Required(ErrorMessage = "Amount is required.")]
        [Range(typeof(decimal), "0.01", "1000000", ErrorMessage = "Amount must be between 0.01 and 1,000,000.")]
        public decimal Amount { get; set; }
    }
}
