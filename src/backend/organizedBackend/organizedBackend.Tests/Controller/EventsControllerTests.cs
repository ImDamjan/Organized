using Moq;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Http;
using organizedBackend.Controllers;
using organizedBackend.Interfaces;
using organizedBackend.DTOs;
using organizedBackend.Models;
using organizedBackend.Services;
using System.IO;
using System.Threading.Tasks;
using System.Text.Json;
using System.Security.Claims;
using System.Collections.Generic;
using Xunit;

namespace organizedBackend.Tests.Controller
{
    public class EventsControllerTests
    {
        private readonly Mock<IEventService> _eventService;
        private readonly Mock<ITicketTypeService> _ticketTypeService;
        private readonly Mock<IUserService> _userService;
        private readonly Mock<CityCacheService> _cityCacheService;
        private readonly EventsController _controller;

        public EventsControllerTests()
        {
            _eventService = new Mock<IEventService>();
            _ticketTypeService = new Mock<ITicketTypeService>();
            _userService = new Mock<IUserService>();
            _cityCacheService = new Mock<CityCacheService>();
            _controller = new EventsController(
                _eventService.Object,
                _ticketTypeService.Object,
                _userService.Object,
                _cityCacheService.Object
            );
            
            // Setup HttpContext with ClaimsPrincipal containing email claim
            var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[]
            {
                new Claim(ClaimTypes.Email, "test@example.com")
            }, "mock"));
            
            _controller.ControllerContext = new ControllerContext()
            {
                HttpContext = new DefaultHttpContext() { User = user }
            };
            
            // Mock the user service to return a user for the email
            _userService.Setup(s => s.GetAllUsersAsync())
                .ReturnsAsync(new List<User> { new User { Id = "testUserId", Email = "test@example.com" } });
        }

        private static IFormFile CreateFakeImage()
        {
            var stream = new MemoryStream(new byte[1]);
            return new FormFile(stream, 0, 1, "Image", "test.jpg");
        }

        private class EventTestData
        {
            public string name { get; set; } = "Test Event";
            public string datumPocetka { get; set; } = "2025-07-20T11:15:00.786Z";
            public string datumZavrsetka { get; set; } = "2025-07-21T11:15:00.786Z";
            public string organizator { get; set; } = "Test Organizator";
            public string opis { get; set; } = "Test description";
            public object[] adresa { get; set; } = new object[] { new { } };
            public object[] sadrzaj { get; set; } = []; 
            
            public string ToJson()
            {
                return JsonSerializer.Serialize(this);
            }
        }

        private EventFormDataDto CreateEventForm(Action<EventTestData> customize = null)
        {
            var testData = new EventTestData();
            customize?.Invoke(testData);
            
            return new EventFormDataDto
            {
                Image = CreateFakeImage(),
                EventData = testData.ToJson()
            };
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenNameMissing()
        {
            var form = CreateEventForm(data => data.name = "");
            var result = await _controller.Create(form);
            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenOrganizatorMissing()
        {
            var form = CreateEventForm(data => data.organizator = null);
            var result = await _controller.Create(form);
            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenDatumPocetkaMissingOrInvalid()
        {
            // Missing datumPocetka
            var formMissing = CreateEventForm(data => data.datumPocetka = null);
            var result1 = await _controller.Create(formMissing);
            Assert.IsType<BadRequestObjectResult>(result1);

            // Empty datumPocetka
            var formEmpty = CreateEventForm(data => data.datumPocetka = "");
            var result2 = await _controller.Create(formEmpty);
            Assert.IsType<BadRequestObjectResult>(result2);

            // Invalid datumPocetka
            var formInvalid = CreateEventForm(data => data.datumPocetka = "not-a-date");
            var result3 = await _controller.Create(formInvalid);
            Assert.IsType<BadRequestObjectResult>(result3);
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenDatumZavrsetkaMissingOrInvalid()
        {
            // Missing datumZavrsetka
            var formMissing = CreateEventForm(data => data.datumZavrsetka = null);
            var result1 = await _controller.Create(formMissing);
            Assert.IsType<BadRequestObjectResult>(result1);

            // Empty datumZavrsetka
            var formEmpty = CreateEventForm(data => data.datumZavrsetka = "");
            var result2 = await _controller.Create(formEmpty);
            Assert.IsType<BadRequestObjectResult>(result2);

            // Invalid datumZavrsetka
            var formInvalid = CreateEventForm(data => data.datumZavrsetka = "not-a-date");
            var result3 = await _controller.Create(formInvalid);
            Assert.IsType<BadRequestObjectResult>(result3);
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenAdresaMissingOrInvalid()
        {
            // Missing adresa
            var formMissing = CreateEventForm(data => data.adresa = null);
            var result1 = await _controller.Create(formMissing);
            Assert.IsType<BadRequestObjectResult>(result1);

            // Empty adresa
            var formEmptyArray = CreateEventForm(data => data.adresa = new object[] { });
            var result3 = await _controller.Create(formEmptyArray);
            Assert.IsType<BadRequestObjectResult>(result3);
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenOpisMissingOrEmpty()
        {
            // Missing opis
            var formMissing = CreateEventForm(data => data.opis = null);
            var result1 = await _controller.Create(formMissing);
            Assert.IsType<BadRequestObjectResult>(result1);

            // Empty opis
            var formEmpty = CreateEventForm(data => data.opis = "");
            var result2 = await _controller.Create(formEmpty);
            Assert.IsType<BadRequestObjectResult>(result2);
        }

        [Fact]
        public async Task Create_ReturnsBadRequest_WhenSadrzajContainsObjectWithEmptyStand()
        {
            // Sadrzaj with an object that has an empty stand array
            var formWithInvalidSadrzaj = CreateEventForm(data => data.sadrzaj = new object[]
            {
                new { stand = new object[] { } } // Empty stand array
            });
            var result1 = await _controller.Create(formWithInvalidSadrzaj);
            Assert.IsType<BadRequestObjectResult>(result1);

            // Sadrzaj with an object that has a non-empty stand array
            var formWithValidSadrzaj = CreateEventForm(data => data.sadrzaj = new object[]
            {
                new { stand = new object[] { new { } } } // Non-empty stand array
            });
            var result2 = await _controller.Create(formWithValidSadrzaj);
            Assert.IsNotType<BadRequestObjectResult>(result2);

            // Sadrzaj is null (should be valid)
            var formWithoutSadrzaj = CreateEventForm(data => data.sadrzaj = null);
            var result3 = await _controller.Create(formWithoutSadrzaj);
            Assert.IsNotType<BadRequestObjectResult>(result3);

            // Sadrzaj is an empty array (should be valid)
            var formWithEmptySadrzaj = CreateEventForm(data => data.sadrzaj = new object[] { });
            var result4 = await _controller.Create(formWithEmptySadrzaj);
            Assert.IsNotType<BadRequestObjectResult>(result4);
        }

        [Fact]
        public async Task Create_ValidatesAdresaFormat()
        {
            // Valid address format with label and koordinateAdrese
            var formWithValidAdresa = CreateEventForm(data => data.adresa = new object[]
            {
                new { 
                    label = "As, 241, Gospodara Vucica, МЗ Врачарско поље, Београд (Звездара), Zvezdara Urban Municipality, Belgrade, City of Belgrade, Central Serbia, 11050, Serbia",
                    koordinateAdrese = new { 
                        lat = 44.7923786,
                        lng = 20.5018423
                    }
                }
            });
            var result1 = await _controller.Create(formWithValidAdresa);
            Assert.IsNotType<BadRequestObjectResult>(result1);
            
            // Invalid address - missing label
            var formWithMissingLabel = CreateEventForm(data => data.adresa = new object[]
            {
                new { 
                    koordinateAdrese = new { 
                        lat = 44.7923786,
                        lng = 20.5018423
                    }
                }
            });
            var result2 = await _controller.Create(formWithMissingLabel);
            Assert.IsType<BadRequestObjectResult>(result2);
            
            // Invalid address - missing koordinateAdrese
            var formWithMissingCoordinates = CreateEventForm(data => data.adresa = new object[]
            {
                new { 
                    label = "As, 241, Gospodara Vucica, Belgrade, Serbia"
                }
            });
            var result3 = await _controller.Create(formWithMissingCoordinates);
            Assert.IsType<BadRequestObjectResult>(result3);
            
            // Invalid address - koordinateAdrese missing lat or lng
            var formWithIncompleteCoordinates = CreateEventForm(data => data.adresa = new object[]
            {
                new { 
                    label = "As, 241, Gospodara Vucica, Belgrade, Serbia",
                    koordinateAdrese = new { 
                        lat = 44.7923786
                        // lng missing
                    }
                }
            });
            var result4 = await _controller.Create(formWithIncompleteCoordinates);
            Assert.IsType<BadRequestObjectResult>(result4);
        }
    }
}
