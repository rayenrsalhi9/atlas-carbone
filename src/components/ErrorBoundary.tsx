import React from 'react';

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen grid place-items-center p-6 text-center">
          <div>
            <h1 className="text-xl font-bold">Impossible d'afficher Oubeid Allah Fadhel</h1>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 rounded-lg border"
            >
              Recharger la page
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
