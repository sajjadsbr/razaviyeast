IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [AuditLogs] (
        [Id] int NOT NULL IDENTITY,
        [Actor] nvarchar(64) NOT NULL,
        [Action] nvarchar(64) NOT NULL,
        [EntityName] nvarchar(64) NOT NULL,
        [EntityId] nvarchar(64) NULL,
        [Details] nvarchar(1000) NULL,
        [IpAddress] nvarchar(64) NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [Awards] (
        [Id] int NOT NULL IDENTITY,
        [Year] int NOT NULL,
        [ImagePath] nvarchar(400) NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_Awards] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [FormSubmissions] (
        [Id] int NOT NULL IDENTITY,
        [Kind] nvarchar(40) NOT NULL,
        [Name] nvarchar(150) NOT NULL,
        [Phone] nvarchar(30) NULL,
        [Email] nvarchar(200) NULL,
        [Subject] nvarchar(200) NULL,
        [Message] nvarchar(4000) NOT NULL,
        [Status] nvarchar(20) NOT NULL,
        [IpAddress] nvarchar(64) NULL,
        [HandledBy] nvarchar(64) NULL,
        [HandledAt] datetimeoffset NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_FormSubmissions] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [News] (
        [Id] int NOT NULL IDENTITY,
        [Slug] nvarchar(160) NOT NULL,
        [PublishedAt] datetimeoffset NOT NULL,
        [IsHighlighted] bit NOT NULL,
        [IsPublished] bit NOT NULL,
        [ImagePath] nvarchar(400) NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_News] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [Products] (
        [Id] int NOT NULL IDENTITY,
        [Slug] nvarchar(160) NOT NULL,
        [Brand] nvarchar(80) NULL,
        [Category] int NOT NULL,
        [Package] nvarchar(120) NULL,
        [ShelfLife] nvarchar(max) NULL,
        [Storage] nvarchar(max) NULL,
        [Dosage] nvarchar(max) NULL,
        [Code] nvarchar(max) NULL,
        [ImagePath] nvarchar(400) NULL,
        [IsPublished] bit NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_Products] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [Roles] (
        [Id] int NOT NULL IDENTITY,
        [Name] nvarchar(64) NOT NULL,
        [Permissions] nvarchar(500) NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_Roles] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [Users] (
        [Id] int NOT NULL IDENTITY,
        [UserName] nvarchar(64) NOT NULL,
        [DisplayName] nvarchar(150) NOT NULL,
        [PasswordHash] nvarchar(400) NOT NULL,
        [IsActive] bit NOT NULL,
        [IsTwoFactorEnabled] bit NOT NULL,
        [TwoFactorSecret] nvarchar(64) NULL,
        [FailedLoginCount] int NOT NULL,
        [LockedUntil] datetimeoffset NULL,
        [LastLoginAt] datetimeoffset NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [AwardTranslations] (
        [Id] int NOT NULL IDENTITY,
        [AwardId] int NOT NULL,
        [LanguageCode] nvarchar(max) NOT NULL,
        [Title] nvarchar(max) NOT NULL,
        CONSTRAINT [PK_AwardTranslations] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_AwardTranslations_Awards_AwardId] FOREIGN KEY ([AwardId]) REFERENCES [Awards] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [NewsTranslations] (
        [Id] int NOT NULL IDENTITY,
        [NewsItemId] int NOT NULL,
        [LanguageCode] nvarchar(5) NOT NULL,
        [Title] nvarchar(300) NOT NULL,
        [Summary] nvarchar(1500) NOT NULL,
        [Body] nvarchar(max) NULL,
        CONSTRAINT [PK_NewsTranslations] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_NewsTranslations_News_NewsItemId] FOREIGN KEY ([NewsItemId]) REFERENCES [News] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [ProductTranslations] (
        [Id] int NOT NULL IDENTITY,
        [ProductId] int NOT NULL,
        [LanguageCode] nvarchar(5) NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [Summary] nvarchar(1000) NOT NULL,
        [Description] nvarchar(max) NULL,
        CONSTRAINT [PK_ProductTranslations] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ProductTranslations_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE TABLE [UserRoles] (
        [UserId] int NOT NULL,
        [RoleId] int NOT NULL,
        CONSTRAINT [PK_UserRoles] PRIMARY KEY ([UserId], [RoleId]),
        CONSTRAINT [FK_UserRoles_Roles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [Roles] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_UserRoles_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AuditLogs_CreatedAt] ON [AuditLogs] ([CreatedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_AwardTranslations_AwardId] ON [AwardTranslations] ([AwardId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_FormSubmissions_Status_CreatedAt] ON [FormSubmissions] ([Status], [CreatedAt]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_News_Slug] ON [News] ([Slug]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_NewsTranslations_NewsItemId_LanguageCode] ON [NewsTranslations] ([NewsItemId], [LanguageCode]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Products_Slug] ON [Products] ([Slug]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ProductTranslations_ProductId_LanguageCode] ON [ProductTranslations] ([ProductId], [LanguageCode]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Roles_Name] ON [Roles] ([Name]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_UserRoles_RoleId] ON [UserRoles] ([RoleId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Users_UserName] ON [Users] ([UserName]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213034326_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261213034326_InitialCreate', N'10.0.16');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213040655_AddAppLogs'
)
BEGIN
    CREATE TABLE [Logs] (
        [Id] bigint NOT NULL IDENTITY,
        [Timestamp] datetimeoffset NOT NULL,
        [Level] nvarchar(20) NOT NULL,
        [Category] nvarchar(200) NOT NULL,
        [Message] nvarchar(2000) NOT NULL,
        [Exception] nvarchar(max) NULL,
        [Path] nvarchar(500) NULL,
        [Method] nvarchar(10) NULL,
        [StatusCode] int NULL,
        [UserName] nvarchar(64) NULL,
        [IpAddress] nvarchar(64) NULL,
        [TraceId] nvarchar(64) NULL,
        CONSTRAINT [PK_Logs] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213040655_AddAppLogs'
)
BEGIN
    CREATE INDEX [IX_Logs_Level_Timestamp] ON [Logs] ([Level], [Timestamp]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213040655_AddAppLogs'
)
BEGIN
    CREATE INDEX [IX_Logs_Timestamp] ON [Logs] ([Timestamp]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213040655_AddAppLogs'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261213040655_AddAppLogs', N'10.0.16');
END;

COMMIT;
GO

BEGIN TRANSACTION;
IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [FooterSettings] (
        [Id] int NOT NULL IDENTITY,
        [IntroFa] nvarchar(1000) NOT NULL,
        [IntroEn] nvarchar(1000) NULL,
        [IntroAr] nvarchar(1000) NULL,
        [IntroRu] nvarchar(1000) NULL,
        [FactoryAddress] nvarchar(500) NOT NULL,
        [OfficeAddress] nvarchar(500) NOT NULL,
        [FactoryPhone] nvarchar(40) NOT NULL,
        [OfficePhone] nvarchar(40) NOT NULL,
        [Email] nvarchar(200) NOT NULL,
        [PostalCode] nvarchar(20) NULL,
        [Copyright] nvarchar(300) NULL,
        [CodalUrl] nvarchar(300) NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_FooterSettings] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [Pages] (
        [Id] int NOT NULL IDENTITY,
        [Slug] nvarchar(160) NOT NULL,
        [SortOrder] int NOT NULL,
        [IsPublished] bit NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_Pages] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [People] (
        [Id] int NOT NULL IDENTITY,
        [Group] int NOT NULL,
        [SortOrder] int NOT NULL,
        [ImagePath] nvarchar(400) NULL,
        [IsPublished] bit NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_People] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [StockReportGroups] (
        [Id] int NOT NULL IDENTITY,
        [Slug] nvarchar(160) NOT NULL,
        [SortOrder] int NOT NULL,
        [IsPublished] bit NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_StockReportGroups] PRIMARY KEY ([Id])
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [PageTranslation] (
        [Id] int NOT NULL IDENTITY,
        [PageId] int NOT NULL,
        [LanguageCode] nvarchar(450) NOT NULL,
        [Title] nvarchar(300) NOT NULL,
        [Lede] nvarchar(1000) NOT NULL,
        [Body] nvarchar(max) NULL,
        CONSTRAINT [PK_PageTranslation] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PageTranslation_Pages_PageId] FOREIGN KEY ([PageId]) REFERENCES [Pages] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [PersonTranslations] (
        [Id] int NOT NULL IDENTITY,
        [PersonId] int NOT NULL,
        [LanguageCode] nvarchar(5) NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [Role] nvarchar(200) NOT NULL,
        [Bio] nvarchar(3000) NULL,
        CONSTRAINT [PK_PersonTranslations] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PersonTranslations_People_PersonId] FOREIGN KEY ([PersonId]) REFERENCES [People] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [StockReportGroupTranslation] (
        [Id] int NOT NULL IDENTITY,
        [StockReportGroupId] int NOT NULL,
        [LanguageCode] nvarchar(450) NOT NULL,
        [Title] nvarchar(300) NOT NULL,
        CONSTRAINT [PK_StockReportGroupTranslation] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_StockReportGroupTranslation_StockReportGroups_StockReportGroupId] FOREIGN KEY ([StockReportGroupId]) REFERENCES [StockReportGroups] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE TABLE [StockReportItems] (
        [Id] int NOT NULL IDENTITY,
        [StockReportGroupId] int NOT NULL,
        [Title] nvarchar(300) NOT NULL,
        [FilePath] nvarchar(500) NULL,
        [PublishedAt] datetimeoffset NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetimeoffset NOT NULL,
        [UpdatedAt] datetimeoffset NULL,
        [IsDeleted] bit NOT NULL,
        CONSTRAINT [PK_StockReportItems] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_StockReportItems_StockReportGroups_StockReportGroupId] FOREIGN KEY ([StockReportGroupId]) REFERENCES [StockReportGroups] ([Id]) ON DELETE CASCADE
    );
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Pages_Slug] ON [Pages] ([Slug]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE UNIQUE INDEX [IX_PageTranslation_PageId_LanguageCode] ON [PageTranslation] ([PageId], [LanguageCode]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE INDEX [IX_People_Group_SortOrder] ON [People] ([Group], [SortOrder]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE UNIQUE INDEX [IX_PersonTranslations_PersonId_LanguageCode] ON [PersonTranslations] ([PersonId], [LanguageCode]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE UNIQUE INDEX [IX_StockReportGroups_Slug] ON [StockReportGroups] ([Slug]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE UNIQUE INDEX [IX_StockReportGroupTranslation_StockReportGroupId_LanguageCode] ON [StockReportGroupTranslation] ([StockReportGroupId], [LanguageCode]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    CREATE INDEX [IX_StockReportItems_StockReportGroupId] ON [StockReportItems] ([StockReportGroupId]);
END;

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261213043101_AddContentModules'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261213043101_AddContentModules', N'10.0.16');
END;

COMMIT;
GO

