using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace Demo.Controllers;

public sealed class MapController(IWebHostEnvironment environment) : Controller
{
    [HttpGet("/")]
    public IActionResult Index() => View();

    // Only the bundled, fictional latitude sequence is read. No TLE import or orbit calculation.
    [HttpGet("/api/track")]
    public IActionResult Track()
    {
        var path = Path.Combine(environment.ContentRootPath, "Data", "track.json");
        try
        {
            using var input = System.IO.File.OpenRead(path);
            if (input.Length > 4096)
                return Unavailable();

            var samples = JsonSerializer.Deserialize<double[]>(input);
            if (samples is not { Length: 49 } ||
                samples.Any(value => !double.IsFinite(value) || value is < -90 or > 90))
                return Unavailable();

            return Ok(samples.Select((latitude, frame) => new
            {
                latitude,
                longitude = -180 + frame * 7.5
            }));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException)
        {
            return Unavailable();
        }
    }

    private ObjectResult Unavailable() =>
        StatusCode(StatusCodes.Status503ServiceUnavailable, new { error = "Траектория недоступна" });
}
