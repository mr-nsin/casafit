using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CasaFit.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "accounts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    phone_e164 = table.Column<string>(type: "text", nullable: true),
                    email_norm = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    locale = table.Column<string>(type: "text", nullable: false, defaultValue: "en-IN"),
                    onboarded = table.Column<bool>(type: "boolean", nullable: false),
                    free_checks_remaining = table.Column<int>(type: "integer", nullable: false, defaultValue: 2),
                    pro_active = table.Column<bool>(type: "boolean", nullable: false),
                    pro_expires_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_accounts", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "deleted_identifier_hashes",
                columns: table => new
                {
                    hash = table.Column<byte[]>(type: "bytea", nullable: false),
                    deleted_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    expires_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_deleted_identifier_hashes", x => x.hash);
                });

            migrationBuilder.CreateTable(
                name: "form_check_events",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    account_id = table.Column<Guid>(type: "uuid", nullable: false),
                    kind = table.Column<string>(type: "text", nullable: false),
                    idempotency_key = table.Column<string>(type: "text", nullable: false),
                    at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_form_check_events", x => x.id);
                    table.ForeignKey(
                        name: "FK_form_check_events_accounts_account_id",
                        column: x => x.account_id,
                        principalTable: "accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "otp_attempts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    account_id = table.Column<Guid>(type: "uuid", nullable: true),
                    identifier = table.Column<string>(type: "text", nullable: false),
                    channel = table.Column<string>(type: "text", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    success = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_otp_attempts", x => x.id);
                    table.ForeignKey(
                        name: "FK_otp_attempts_accounts_account_id",
                        column: x => x.account_id,
                        principalTable: "accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "plans",
                columns: table => new
                {
                    account_id = table.Column<Guid>(type: "uuid", nullable: false),
                    goal = table.Column<string>(type: "text", nullable: false),
                    styles_mask = table.Column<int>(type: "integer", nullable: false),
                    days_per_week = table.Column<int>(type: "integer", nullable: false),
                    experience = table.Column<string>(type: "text", nullable: false),
                    flags_json = table.Column<string>(type: "text", nullable: false),
                    week_number = table.Column<int>(type: "integer", nullable: false, defaultValue: 1),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_plans", x => x.account_id);
                    table.ForeignKey(
                        name: "FK_plans_accounts_account_id",
                        column: x => x.account_id,
                        principalTable: "accounts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_accounts_email_norm",
                table: "accounts",
                column: "email_norm",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_accounts_phone_e164",
                table: "accounts",
                column: "phone_e164",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_form_check_events_account_id_kind_idempotency_key",
                table: "form_check_events",
                columns: new[] { "account_id", "kind", "idempotency_key" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_otp_attempts_account_id",
                table: "otp_attempts",
                column: "account_id");

            migrationBuilder.CreateIndex(
                name: "IX_otp_attempts_identifier_created_at",
                table: "otp_attempts",
                columns: new[] { "identifier", "created_at" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "deleted_identifier_hashes");

            migrationBuilder.DropTable(
                name: "form_check_events");

            migrationBuilder.DropTable(
                name: "otp_attempts");

            migrationBuilder.DropTable(
                name: "plans");

            migrationBuilder.DropTable(
                name: "accounts");
        }
    }
}
