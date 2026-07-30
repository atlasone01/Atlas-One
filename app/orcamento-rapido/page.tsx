'use client'

import { useState } from 'react'
import { ArrowLeft, Send, Calculator, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { calcularEsquadria, calcularValorVenda } from '@/lib/calculos'
import { TipoEsquadria, Acabamento } from '@/lib/tipos'
import { supabase } from '@/lib/supabase'
import { v4 as uuidv4 } from 'uuid'

const tipos = [
  { value: 'porta_correr', label: 'Porta de Correr' },
  { value: 'porta_pivotante', label: 'Porta Pivotante' },
  { value: 'porta_abrir', label: 'Porta de Abrir' },
  { value: 'janela_correr', label: 'Janela de Correr' },
  { value: 'janela_maximiar', label: 'Janela Maximiar' },
  { value: 'janela_basculante', label: 'Janela Basculante' },
  { value: 'vitro', label: 'Vitrô' },
  { value: 'fachada', label: 'Fachada' },
  { value: 'box', label: 'Box de Banheiro' },
  { value: 'outro', label: 'Outro' },
]

const acabamentos = [
  { value: 'natural', label: 'Natural (bruto)' },
  { value: 'branco', label: 'Branco' },
  { value: 'preto', label: 'Preto' },
  { value: 'cinza', label: 'Cinza' },
  { value: 'madeirado', label: 'Madeirado' },
  { value: 'pintura_eletrostatica', label: 'Pintura Eletrostática' },
  { value: 'outro', label: 'Outro' },
]

export default function OrcamentoRapido() {
  const [modo, setModo] = useState('formulario')
  const [tipo, setTipo] = useState('porta_correr')
  const [largura, setLargura] = useState('')
  const [altura, setAltura] = useState('')
  const [quantidade, setQuantidade] = useState('1')
  const [acabamento, setAcabamento] = useState('natural')
  const [descricaoLivre, setDescricaoLivre] = useState('')
  const [clienteNome, setClienteNome] = useState('')
  const [clienteWhatsapp, setClienteWhatsapp] = useState('')
  const [resultado, setResultado] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [salvo, setSalvo] = useState(false)
  const [erro, setErro] = useState('')

  function calcular() {
    const l = parseFloat(largura.replace(',', '.'))
    const a = parseFloat(altura.replace(',', '.'))
    const q = parseInt(quantidade) || 1
    if (!l || !a || l < 100 || a < 100) {
      setErro('Medidas mínimas: 100mm x 100mm')
      return
    }
    setErro('')
    const calc = calcularEsquadria(tipo, l, a, q)
    const venda = calcularValorVenda(calc.custo_material, 40)
    setResultado({ custo: calc.custo_material, venda })
  }

  async function salvar() {
    if (!clienteNome.trim()) {
      setErro('Informe o nome do cliente')
      return
    }
    if (!resultado) return
    setSalvando(true)
    const { error } = await supabase.from('orcamentos').insert({
      id: uuidv4(),
      cliente_nome: clienteNome,
      cliente_whatsapp: clienteWhatsapp,
      tipo_esquadria: tipo,
      largura_mm: parseFloat(largura),
      altura_mm: parseFloat(altura),
      quantidade: parseInt(quantidade) || 1,
      acabamento: modo === 'formulario' ? acabamento : null,
      descricao_livre: modo === 'texto_livre' ? descricaoLivre : null,
      valor_estimado: resultado.venda,
      status: 'rascunho',
      modo_entrada: modo,
    })
    setSalvando(false)
    if (error) {
      setErro('Erro ao salvar: ' + error.message)
    } else {
      setSalvo(true)
    }
  }

  if (salvo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800 mb-2">Orçamento salvo!</h2>
          <p className="text-slate-500 mb-2">{clienteNome}</p>
          <p className="text-2xl font-bold text-emerald-600 mb-6">R$ {resultado?.venda.toFixed(2)}</p>
          <div className="flex gap-3 justify-center">
            <Link href="/orcamento-rapido" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Novo orçamento</Link>
            <Link href="/historico" className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition">Ver histórico</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-slate-100 rounded-lg transition"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-lg font-bold text-slate-800">Orçamento Rápido</h1>
            <p className="text-sm text-slate-500">Informe os dados e receba o valor na hora</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex gap-2 bg-white rounded-xl p-1 border border-slate-200 mb-6">
          <button onClick={() => setModo('formulario')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition ${modo === 'formulario' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
            Formulário rápido
          </button>
          <button onClick={() => setModo('texto_livre')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition ${modo === 'texto_livre' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>
            Descrever em texto
          </button>
        </div>

        {modo === 'texto_livre' ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">Descreva o que precisa</label>
            <textarea value={descricaoLivre} onChange={e => setDescricaoLivre(e.target.value)}
              placeholder="Ex: Preciso de uma porta de correr 2 folhas com 1,80m de largura por 2,10m de altura, na cor branca..."
              className="w-full h-32 border border-slate-300 rounded-xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Tipo de esquadria</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {tipos.map(t => (
                  <button key={t.value} onClick={() => setTipo(t.value)}
                    className={`p-3 rounded-xl text-sm border transition ${tipo === t.value ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="text-sm font-medium text-slate-700 mb-4">Medidas</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Largura (mm)</label>
                  <input type="number" value={largura} onChange={e => setLargura(e.target.value)} placeholder="1800"
                    className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Altura (mm)</label>
                  <input type="number" value={altura} onChange={e => setAltura(e.target.value)} placeholder="2100"
                    className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Quantidade</label>
                  <input type="number" value={quantidade} onChange={e => setQuantidade(e.target.value)} min="1"
                    className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Acabamento / Cor</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {acabamentos.map(a => (
                  <button key={a.value} onClick={() => setAcabamento(a.value)}
                    className={`p-3 rounded-xl text-sm border transition ${acabamento === a.value ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {!resultado && (
          <button onClick={calcular}
            className="w-full mt-6 py-3.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2">
            <Calculator size={18} /> Calcular orçamento
          </button>
        )}

        {erro && <p className="text-red-500 text-sm mt-3 text-center">{erro}</p>}

        {resultado && (
          <div className="mt-6 bg-white rounded-2xl border-2 border-emerald-200 p-6">
            <h3 className="text-sm font-medium text-slate-700 mb-4">Resultado do orçamento</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-xs text-slate-500 mb-1">Custo estimado</p>
                <p className="text-xl font-bold text-slate-700">R$ {resultado.custo.toFixed(2)}</p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-4">
                <p className="text-xs text-slate-500 mb-1">Valor de venda sugerido</p>
                <p className="text-2xl font-bold text-emerald-600">R$ {resultado.venda.toFixed(2)}</p>
              </div>
            </div>
            <div className="space-y-3 mb-6">
              <input type="text" value={clienteNome} onChange={e => setClienteNome(e.target.value)} placeholder="Nome do cliente *"
                className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="text" value={clienteWhatsapp} onChange={e => setClienteWhatsapp(e.target.value)} placeholder="WhatsApp (opcional)"
                className="w-full border border-slate-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="flex gap-3">
              <button onClick={salvar} disabled={salvando}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2">
                <Send size={16} /> {salvando ? 'Salvando...' : 'Salvar orçamento'}
              </button>
              <button onClick={() => setResultado(null)}
                className="px-6 py-3 border border-slate-300 rounded-xl text-slate-600 hover:bg-slate-50 transition">Recalcular</button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}