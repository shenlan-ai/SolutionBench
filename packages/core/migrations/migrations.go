package migrations

import (
	"embed"
	"errors"
	"fmt"

	"github.com/golang-migrate/migrate/v4"
	// Register the PostgreSQL migration database driver.
	_ "github.com/golang-migrate/migrate/v4/database/postgres"
	"github.com/golang-migrate/migrate/v4/source/iofs"
)

//go:embed *.sql
var files embed.FS

func Up(databaseURL string) error {
	runner, err := newRunner(databaseURL)
	if err != nil {
		return err
	}
	defer closeRunner(runner)

	if err := runner.Up(); err != nil && !errors.Is(err, migrate.ErrNoChange) {
		return fmt.Errorf("apply migrations: %w", err)
	}
	return nil
}

func Version(databaseURL string) (uint, bool, error) {
	runner, err := newRunner(databaseURL)
	if err != nil {
		return 0, false, err
	}
	defer closeRunner(runner)
	return runner.Version()
}

func newRunner(databaseURL string) (*migrate.Migrate, error) {
	source, err := iofs.New(files, ".")
	if err != nil {
		return nil, fmt.Errorf("open embedded migrations: %w", err)
	}
	runner, err := migrate.NewWithSourceInstance("iofs", source, databaseURL)
	if err != nil {
		return nil, fmt.Errorf("create migration runner: %w", err)
	}
	return runner, nil
}

func closeRunner(runner *migrate.Migrate) {
	sourceErr, databaseErr := runner.Close()
	if sourceErr != nil || databaseErr != nil {
		// Close errors are not actionable after a migration command has completed.
		_ = sourceErr
		_ = databaseErr
	}
}
