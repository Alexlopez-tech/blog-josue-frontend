import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Algo salió mal</h1>
        <p className="mt-4 text-slate-400">Puede que el sitio se haya actualizado. Recarga la página.</p>
        <button className="btn-primary mt-8" onClick={() => window.location.reload()}>Recargar</button>
      </div>
    )
  }
}
