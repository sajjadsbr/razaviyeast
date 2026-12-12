namespace RazaviYeast.Application.Abstractions;

/// <summary>Marker for a read-only operation.</summary>
public interface IQuery<TResponse>;

/// <summary>Handles one query type. Register every handler in the application assembly.</summary>
public interface IQueryHandler<in TQuery, TResponse>
    where TQuery : IQuery<TResponse>
{
    Task<TResponse> HandleAsync(TQuery query, CancellationToken cancellationToken);
}

/// <summary>Marker for a state change.</summary>
public interface ICommand<TResponse>;

public interface ICommandHandler<in TCommand, TResponse>
    where TCommand : ICommand<TResponse>
{
    Task<TResponse> HandleAsync(TCommand command, CancellationToken cancellationToken);
}

/// <summary>
/// Non-generic bridge used by the dispatcher so it can resolve handlers from DI
/// without reflection on members and without <c>dynamic</c>.
/// </summary>
public interface IQueryHandlerUntyped
{
    Task<object?> ExecuteAsync(object query, CancellationToken cancellationToken);
}

public interface ICommandHandlerUntyped
{
    Task<object?> ExecuteAsync(object command, CancellationToken cancellationToken);
}

/// <summary>Resolves the handler for a query or command at run time.</summary>
public interface ICqrsDispatcher
{
    Task<TResponse> QueryAsync<TResponse>(IQuery<TResponse> query, CancellationToken cancellationToken = default);
    Task<TResponse> CommandAsync<TResponse>(ICommand<TResponse> command, CancellationToken cancellationToken = default);
}
