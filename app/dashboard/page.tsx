'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, TrendingUp, DollarSign, FileText, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, aprovados: 0, recusados: 0, valorTotal: 0 })
  const [carregando, setCarregando] = useState(true)

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data } = await supabase.from('orcamentos').select('valor_estimado, status')
    if (data) {
      setStats({
        total: data.length,
        aprovados: data.filter(o => o.status === 'aprovado' || o.status === 'convertido').length,
        recusados: data.filter(o => o.status === 'recusado').length,
        valorTotal: data.reduce((s, o) => s + (o.valor_estimado || 0), 0),
      })
    }
    setCarregando(false)
  }

  const cards = [
    { label: 'Total de orçamentos', valor: stats.total, icon: FileText, cor: 'blue' },
    { label: 'Aprovados / Convertidos', valor: stats.aprovados, icon: CheckCircle, cor: 'emerald' },
    { label: 'Recusados', valor: stats.recusados, icon: XCircle, cor: 'red' },
    { label: 'Valor total estimado', valor: `R$ ${stats.valorTotal.toFixed(2)}`, icon: DollarSign, cor: 'amber' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg transition"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-lg font-bold text-slate-800">Dashboard</h1>
            <p className="text-sm text-slate-500">Visão geral dos orçamentos</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {carregando ? (
          <div className="text-center py-12 text-slate-400">Carregando...</div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {cards.map((card, i) => (
              <div key={i} className={`bg-white rounded-2xl border border-${card.cor}-100 p-6 shadow-sm`}>
                <div className={`w-10 h-10 bg-${card.cor}-100 rounded-xl flex items-center justify-center mb-3`}>
                  <card.icon size={20} className={`text-${card.cor}-600`} />
                </div>
                <p className="text-sm text-slate-500 mb-1">{card.label}</p>
                <p className={`text-2xl font-bold text-${card.cor === 'emerald' ? 'emerald' : card.cor === 'red' ? 'red' : card.cor === 'amber' ? 'amber' : 'blue'}-600`}>
                  {card.valor}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}