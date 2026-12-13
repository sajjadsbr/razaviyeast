using System.Threading.Channels;
using RazaviYeast.Domain.Observability;

namespace RazaviYeast.Infrastructure.Logging;

/// <summary>Bounded in-memory buffer between the logger and the database writer.</summary>
public sealed class LogBuffer
{
    private readonly Channel<AppLog> channel = Channel.CreateBounded<AppLog>(
        new BoundedChannelOptions(2000)
        {
            FullMode = BoundedChannelFullMode.DropWrite,
            SingleReader = true,
            SingleWriter = false,
        });

    public ChannelReader<AppLog> Reader => channel.Reader;

    public bool TryWrite(AppLog log) => channel.Writer.TryWrite(log);
}
