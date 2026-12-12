
namespace RazaviYeast.Application.Abstractions;

/// <summary>
/// Resolves a handler from DI by the query or command type.
/// Typed handlers also implement <see cref="IQueryHandlerUntyped"/> /
/// <see cref="ICommandHandlerUntyped"/>, so no member reflection is needed.
/// </summary>
public sealed class CqrsDispatcher(IServiceProvider services) : ICqrsDispatcher
{
    public async Task<TResponse> QueryAsync<TResponse>(
        IQuery<TResponse> query,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);

        var handlerType = typeof(IQueryHandler<,>).MakeGenericType(query.GetType(), typeof(TResponse));
        var handler = services.GetService(handlerType) as IQueryHandlerUntyped
            ?? throw new InvalidOperationException($"No query handler is registered for {query.GetType().Name}.");

        var result = await handler.ExecuteAsync(query, cancellationToken).ConfigureAwait(false);
        return (TResponse)result!;
    }

    public async Task<TResponse> CommandAsync<TResponse>(
        ICommand<TResponse> command,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(command);

        var handlerType = typeof(ICommandHandler<,>).MakeGenericType(command.GetType(), typeof(TResponse));
        var handler = services.GetService(handlerType) as ICommandHandlerUntyped
            ?? throw new InvalidOperationException($"No command handler is registered for {command.GetType().Name}.");

        var result = await handler.ExecuteAsync(command, cancellationToken).ConfigureAwait(false);
        return (TResponse)result!;
    }
}
