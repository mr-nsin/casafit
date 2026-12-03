using System.Text.RegularExpressions;
using CasaFit.Domain.Accounts;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace CasaFit.Infrastructure.Persistence;

/// <summary>Port of api/prisma/schema.prisma. Mirrors docs/data-model.md: keep in sync.</summary>
public sealed class CasaFitDbContext(DbContextOptions<CasaFitDbContext> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<OtpAttempt> OtpAttempts => Set<OtpAttempt>();
    public DbSet<FormCheckEvent> FormCheckEvents => Set<FormCheckEvent>();
    public DbSet<DeletedIdentifierHash> DeletedIdentifierHashes => Set<DeletedIdentifierHash>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Prisma stored these as lower-case strings ('phone' | 'email', 'consume' | 'refund').
        var channel = new ValueConverter<IdentifierKind, string>(
            v => v.ToString().ToLowerInvariant(), v => Enum.Parse<IdentifierKind>(v, true));
        var kind = new ValueConverter<FormCheckEventKind, string>(
            v => v.ToString().ToLowerInvariant(), v => Enum.Parse<FormCheckEventKind>(v, true));

        modelBuilder.Entity<Account>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedNever();
            e.HasIndex(x => x.PhoneE164).IsUnique();
            e.HasIndex(x => x.EmailNorm).IsUnique();
            e.Property(x => x.Locale).HasDefaultValue("en-IN");
            e.Property(x => x.FreeChecksRemaining).HasDefaultValue(Account.FreeChecksForLife);
            e.HasOne(x => x.Plan).WithOne().HasForeignKey<Plan>(p => p.AccountId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Plan>(e =>
        {
            e.HasKey(x => x.AccountId);
            e.Property(x => x.WeekNumber).HasDefaultValue(1);
        });

        modelBuilder.Entity<OtpAttempt>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.Channel).HasConversion(channel);
            e.HasIndex(x => new { x.Identifier, x.CreatedAt });
            e.HasOne<Account>().WithMany().HasForeignKey(x => x.AccountId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<FormCheckEvent>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedNever();
            e.Property(x => x.Kind).HasConversion(kind);
            e.HasIndex(x => new { x.AccountId, x.Kind, x.IdempotencyKey }).IsUnique();
            e.HasOne<Account>().WithMany().HasForeignKey(x => x.AccountId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DeletedIdentifierHash>(e => e.HasKey(x => x.Hash));

        ApplySnakeCaseNames(modelBuilder);
    }

    private static void ApplySnakeCaseNames(ModelBuilder modelBuilder)
    {
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            entity.SetTableName(Snake(entity.ClrType.Name) + (entity.ClrType == typeof(DeletedIdentifierHash) ? "es" : "s"));
            foreach (var property in entity.GetProperties())
            {
                property.SetColumnName(Snake(property.Name));
            }
            foreach (var index in entity.GetIndexes())
            {
                index.SetDatabaseName(null);
            }
        }
    }

    private static string Snake(string name) =>
        Regex.Replace(name, "(?<=[a-z0-9])(?=[A-Z])", "_").ToLowerInvariant();
}
