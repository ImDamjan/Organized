using Microsoft.IdentityModel.Tokens;
using MongoDB.Bson;
using MongoDB.Driver;
using organizedBackend.DTOs;
using organizedBackend.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

public class UserService : IUserService
{
    private readonly IMongoCollection<User> _users;
    private readonly IConfiguration _config;
    private readonly IEmailService _emailService;

    public UserService(IConfiguration config,IEmailService emailService)
    {
        var client = new MongoClient(config.GetConnectionString("MongoDb"));
        var db = client.GetDatabase(Environment.GetEnvironmentVariable("MONGO_DATABASE_NAME"));
        _users = db.GetCollection<User>(Environment.GetEnvironmentVariable("MONGO_USERS_COLLECTION"));
        _config = config;
        _emailService = emailService;
    }

    public async Task<string> RegisterAsync(RegisterDto dto)
    {
        if (await _users.Find(u => u.Email == dto.Email).FirstOrDefaultAsync() != null)
            throw new Exception("Email je već registrovan.");

        PasswordHelper.CreatePasswordHash(dto.Password, out byte[] hash, out byte[] salt);

        var user = new User
        {
            Ime = dto.Ime,
            Prezime = dto.Prezime,
            Telefon = dto.Telefon,
            Email = dto.Email,
            LozinkaHash = hash,
            LozinkaSalt = salt,
            Profilna = "/profileImages/defaultUserIcon.svg",
        };

        await _users.InsertOneAsync(user);

        var email = new EmailDto
        {
            To = user.Email,
            Subject = "Uspesna registracija",
            Body = $@"
                <h2>Zdravo {user.Ime}!</h2>
                <p>Uspešno si se registrovao/la na OrganizedApp.</p>
                <p>Hvala ti što koristiš našu platformu!</p>"
        };

        await _emailService.SendEmailAsync(email);
        return GenerateJwt(user);
    }

    public async Task<(string token, bool isPosetilac)> LoginAsync(LoginDto dto)
    {
        var user = await _users.Find(u => u.Email == dto.Email).FirstOrDefaultAsync();
        if (user == null || !PasswordHelper.VerifyPasswordHash(dto.Lozinka, user.LozinkaHash, user.LozinkaSalt))
            throw new Exception("Pogrešan email ili lozinka.");

        var token = GenerateJwt(user);
        bool isPosetilac = false; 
        return (token, isPosetilac);
    }

    private string GenerateJwt(User user)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.UTF8.GetBytes(_config["Jwt:Key"]);

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.NameIdentifier, user.Id ?? string.Empty), // ADD user id claim
            }),
            Expires = DateTime.UtcNow.AddDays(1),
            Issuer = _config["Jwt:Issuer"],
            Audience = _config["Jwt:Audience"],
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    public async Task SendResetPasswordTokenAsync(string email)
    {
        var user = await _users.Find(u => u.Email == email).FirstOrDefaultAsync();
        if (user == null)
            throw new Exception("Korisnik sa datim email-om ne postoji.");

        string resetToken = Guid.NewGuid().ToString();
        user.PasswordResetToken = resetToken;
        user.ResetTokenExpires = DateTime.UtcNow.AddHours(1);

        await _users.ReplaceOneAsync(u => u.Id == user.Id, user);

        var emailDto = new EmailDto
        {
            To = user.Email,
            Subject = "Resetovanje lozinke - OrganizedApp",
            Body = $@"
            <h2>Zdravo {user.Ime}!</h2>
            <p>Primili smo zahtev za reset lozinke.</p>
            <p><b>{resetToken}</b></p>"
        };

        await _emailService.SendEmailAsync(emailDto);
    }

    public async Task ResetPasswordAsync(ResetPasswordDto dto)
    {
        var user = await _users.Find(u =>
            u.PasswordResetToken == dto.Token &&
            u.ResetTokenExpires > DateTime.UtcNow).FirstOrDefaultAsync();

        if (user==null)
            throw new Exception("Nevazeci token");

        PasswordHelper.CreatePasswordHash(dto.NewPassword, out byte[] hash, out byte[] salt);
        user.LozinkaHash = hash;
        user.LozinkaSalt = salt;
        user.PasswordResetToken = null;
        user.ResetTokenExpires = null;

        await _users.ReplaceOneAsync(u => u.Id == user.Id, user);

        var email = new EmailDto
        {
            To = user.Email,
            Subject = "Uspesno promenjena lozinka",
            Body = $@"
                <h2>Zdravo {user.Ime}!</h2>
                <p>Uspešno si promenio lozinku na OrganizedApp.</p>
                <p>Hvala ti što koristiš našu platformu!</p>"
        };

        await _emailService.SendEmailAsync(email);
    }

    public async Task<List<User>> GetAllUsersAsync()
    {
        return await _users.Find(_ => true).ToListAsync();
    }

    public async Task<bool> AddToWallet(string userId, decimal amount)
    {
        if (amount <= 0m || amount > 1_000_000m) return false;

        const decimal maxBalance = 1_000_000m;

        // Dozvoli dodavanje samo ako bi novo stanje ostalo ≤ maxBalance
        var filter = Builders<User>.Filter.Where(u => u.Id == userId && u.Wallet <= maxBalance - amount);
        var update = Builders<User>.Update.Inc(u => u.Wallet, amount);

        var result = await _users.UpdateOneAsync(filter, update);
        return result.ModifiedCount == 1;
    }

    public async Task<bool> SubtractFromWallet(string userId, decimal amount)
    {
        if (amount <= 0m || amount > 1_000_000m) return false;

        var filter = Builders<User>.Filter.Where(u => u.Id == userId && u.Wallet >= amount);
        var update = Builders<User>.Update.Inc(u => u.Wallet, -amount);

        var result = await _users.UpdateOneAsync(filter, update);
        return result.ModifiedCount == 1;
    }
    public async Task<decimal> GetWalletBalanceAsync(string userId)
    {
        var user = await _users.Find(u => u.Id == userId).FirstOrDefaultAsync();
        return user?.Wallet ?? 0m;
    }
    public async Task UpdateUserAsync(string email, UpdateUserDto dto, string? profileImagePath)
    {
        var user = await _users.Find(u => u.Email == email).FirstOrDefaultAsync();
        if (user == null)
            throw new Exception("User not found.");

        // Delete the old profile image if a new one is provided
        if (!string.IsNullOrEmpty(profileImagePath) && !string.IsNullOrEmpty(user.Profilna))
        {
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            var oldImagePath = Path.Combine(uploadsFolder, user.Profilna);

            if (System.IO.File.Exists(oldImagePath))
            {
                System.IO.File.Delete(oldImagePath);
            }
        }

        // Update allowed fields
        user.Ime = dto.Ime;
        user.Prezime = dto.Prezime;
        user.Telefon = dto.Telefon;

        // Update profile image if provided
        if (!string.IsNullOrEmpty(profileImagePath))
            user.Profilna = profileImagePath;

        // Ensure the filter uses a valid ObjectId
        if (string.IsNullOrEmpty(user.Id) || !ObjectId.TryParse(user.Id, out var objectId))
            throw new Exception("Invalid or missing user ID.");

        // Update the user in the database
        var result = await _users.ReplaceOneAsync(u => u.Id == user.Id, user);
        if (!result.IsAcknowledged || result.ModifiedCount == 0)
            throw new Exception("Failed to update user information.");
    }

    public async Task ChangePasswordAsync(string email, ChangePasswordDto dto)
    {
        var user = await _users.Find(u => u.Email == email).FirstOrDefaultAsync();
        if (user == null)
            throw new Exception("User not found.");

        if (!PasswordHelper.VerifyPasswordHash(dto.CurrentPassword, user.LozinkaHash, user.LozinkaSalt))
            throw new Exception("Current password is incorrect.");

        PasswordHelper.CreatePasswordHash(dto.NewPassword, out byte[] hash, out byte[] salt);
        user.LozinkaHash = hash;
        user.LozinkaSalt = salt;

        var result = await _users.ReplaceOneAsync(u => u.Id == user.Id, user);
        if (!result.IsAcknowledged || result.ModifiedCount == 0)
            throw new Exception("Failed to change password.");
    }
}
