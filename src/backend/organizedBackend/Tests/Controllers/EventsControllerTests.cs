using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using organizedBackend.Controllers;
using organizedBackend.Interfaces;
using organizedBackend.DTOs;
using Microsoft.AspNetCore.Http;
using System.IO;
using System.Threading.Tasks;

public class EventsControllerTests
{
    [Fact]
    public async Task Create_ReturnsBadRequest_WhenImageIsMissing()
    {
        // Arrange
        var eventService = new Mock<IEventService>();
        var ticketTypeService = new Mock<ITicketTypeService>();
        var userService = new Mock<IUserService>();
        var cityCacheService = new Mock<CityCacheService>();
        var controller = new EventsController(eventService.Object, ticketTypeService.Object, userService.Object, cityCacheService.Object);

        var form = new EventFormDataDto
        {
            Image = null,
            EventData = "{\"name\":\"Valid Name\",\"datumPocetka\":\"2025-07-20T11:15:00.786Z\"}"
        };

        // Act
        var result = await controller.Create(form);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Create_ReturnsBadRequest_WhenNameIsMissing()
    {
        // Arrange
        var eventService = new Mock<IEventService>();
        var ticketTypeService = new Mock<ITicketTypeService>();
        var userService = new Mock<IUserService>();
        var cityCacheService = new Mock<CityCacheService>();
        var controller = new EventsController(eventService.Object, ticketTypeService.Object, userService.Object, cityCacheService.Object);

        var stream = new MemoryStream(new byte[1]);
        var formFile = new FormFile(stream, 0, 1, "Data", "test.jpg");

        var form = new EventFormDataDto
        {
            Image = formFile,
            EventData = "{\"name\":\"\",\"datumPocetka\":\"2025-07-20T11:15:00.786Z\"}"
        };

        // Act
        var result = await controller.Create(form);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);
    }
}