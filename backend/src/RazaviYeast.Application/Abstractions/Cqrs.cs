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

/// <summary>Resolves the handler for a query or command at run time.</summary>
public interface ICqrsDispatcher
{
    Task<TResponse> QueryAsync<TResponse>(IQuery<TResponse> query, CancellationToken cancellationToken = default);
    Task<TResponse> CommandAsync<TResponse>(ICommand<TResponse> command, CancellationToken cancellationToken = default);
}
