using Microsoft.IdentityModel.Tokens;
using MongoDB.Bson;
using MongoDB.Driver;
using organizedBackend.DTOs;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

public class UserService : IUserService
{
    private readonly IMongoCollection<User> _users;
    private readonly IConfiguration _config;

    public UserService(IConfiguration config)
    {
        var client = new MongoClient(config.GetConnectionString("MongoDb"));
        var db = client.GetDatabase("YourDbName");
        _users = db.GetCollection<User>("Users");
        _config = config;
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
            Adresa = dto.Adresa,
            Telefon = dto.Telefon,
            Drzava = dto.Drzava,
            Grad = dto.Grad,
            Email = dto.Email,
            LozinkaHash = hash,
            LozinkaSalt = salt,
            Profilna = dto.Profilna,
            IsPosetilac = dto.IsPosetilac,
            Karte = new List<ObjectId>(),
            Events = new List<ObjectId>()
        };


        await _users.InsertOneAsync(user);
        return GenerateJwt(user);
    }

    public async Task<string> LoginAsync(LoginDto dto)
    {
        var user = await _users.Find(u => u.Email == dto.Email).FirstOrDefaultAsync();
        if (user == null || !PasswordHelper.VerifyPasswordHash(dto.Lozinka, user.LozinkaHash, user.LozinkaSalt))
            throw new Exception("Pogrešan email ili lozinka.");

        return GenerateJwt(user);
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
                new Claim("IsPosetilac", user.IsPosetilac.ToString().ToLower())
            }),
            Expires = DateTime.UtcNow.AddDays(1),
            Issuer = _config["Jwt:Issuer"],      
            Audience = _config["Jwt:Audience"],    
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
