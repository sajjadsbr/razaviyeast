using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RazaviYeast.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSecurityStamp : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SecurityStamp",
                table: "Users",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: false,
                defaultValue: "");

            // Existing accounts get a unique stamp so their current tokens stay valid
            // until the next password reset, deactivation or role change.
            migrationBuilder.Sql(
                "UPDATE [Users] SET [SecurityStamp] = CONVERT(nvarchar(64), NEWID()) WHERE [SecurityStamp] = '';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SecurityStamp",
                table: "Users");
        }
    }
}
