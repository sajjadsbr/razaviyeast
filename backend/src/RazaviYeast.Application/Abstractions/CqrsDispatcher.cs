using Microsoft.Extensions.DependencyInjection;

namespace RazaviYeast.Application.Abstractions;

/// <summary>
/// Resolves a handler from DI by the query or command type.
/// One place to change if the project later moves to a source-generated dispatcher.
/// </summary>
public sealed class CqrsDispatcher(IServiceProvider services) : ICqrsDispatcher
{
    public Task<TResponse> QueryAsync<TResponse>(IQuery<TResponse> query, CancellationToken cancellationToken = default)
    {
        var handlerType = typeof(IQueryHandler<,>).MakeGenericType(query.GetType(), typeof(TResponse));
        dynamic handler = services.GetRequiredService(handlerType);
        return handler.HandleAsync((dynamic)query, cancellationToken);
    }

    public Task<TResponse> CommandAsync<TResponse>(ICommand<TResponse> command, CancellationToken cancellationToken = default)
    {
        var handlerType = typeof(ICommandHandler<,>).MakeGenericType(command.GetType(), typeof(TResponse));
        dynamic handler = services.GetRequiredService(handlerType);
        return handler.HandleAsync((dynamic)command, cancellationToken);
    }
}
