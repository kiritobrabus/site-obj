
import React, { useState, useEffect } from 'react'
import { lumi } from '../lib/lumi'
import { Target, DollarSign, CheckCircle, Clock } from 'lucide-react'
import ProgressBar from '../components/ProgressBar'

interface Objectif {
  _id: string
  titre: string
  budget_total: number
  budget_actuel: number
  statut: string
  priorite: string
}

const Dashboard: React.FC = () => {
  const [objectifs, setObjectifs] = useState<Objectif[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchObjectifs()
  }, [])

  const fetchObjectifs = async () => {
    try {
      const { list } = await lumi.entities.objectifs.list()
      setObjectifs(list || [])
    } catch (error) {
      console.error('Erreur lors du chargement des objectifs:', error)
    } finally {
      setLoading(false)
    }
  }

  const stats = {
    total: objectifs.length,
    enCours: objectifs.filter(obj => obj.statut === 'en_cours').length,
    termines: objectifs.filter(obj => obj.statut === 'termine').length,
    budgetTotal: objectifs.reduce((sum, obj) => sum + obj.budget_total, 0),
    budgetActuel: objectifs.reduce((sum, obj) => sum + obj.budget_actuel, 0)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent mb-4">
          Dashboard
        </h1>
        <p className="text-gray-400 text-lg">
          Vue d'ensemble de vos objectifs et progrès
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Objectifs</p>
              <p className="text-3xl font-bold text-white">{stats.total}</p>
            </div>
            <Target className="h-12 w-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">En Cours</p>
              <p className="text-3xl font-bold text-yellow-400">{stats.enCours}</p>
            </div>
            <Clock className="h-12 w-12 text-yellow-400" />
          </div>
        </div>

        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Terminés</p>
              <p className="text-3xl font-bold text-green-400">{stats.termines}</p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-400" />
          </div>
        </div>

        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6 hover:shadow-xl hover:shadow-purple-500/20 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Budget Total</p>
              <p className="text-3xl font-bold text-purple-400">{stats.budgetTotal}€</p>
            </div>
            <DollarSign className="h-12 w-12 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Objectifs récents */}
      <div className="bg-gray-900 border border-purple-600 rounded-xl p-6">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
          <Target className="h-6 w-6 text-purple-500 mr-2" />
          Objectifs Récents
        </h2>

        {objectifs.length === 0 ? (
          <div className="text-center py-12">
            <Target className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Aucun objectif pour le moment</p>
            <p className="text-gray-500">Créez votre premier objectif pour commencer !</p>
          </div>
        ) : (
          <div className="space-y-4">
            {objectifs.slice(0, 5).map((objectif) => {
              const progression = objectif.budget_total > 0 
                ? (objectif.budget_actuel / objectif.budget_total) * 100 
                : 0

              return (
                <div
                  key={objectif._id}
                  className={`p-4 rounded-lg border transition-all ${
                    objectif.statut === 'termine'
                      ? 'bg-green-900/30 border-green-500 opacity-75'
                      : 'bg-gray-800 border-gray-700 hover:border-purple-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className={`font-semibold ${
                      objectif.statut === 'termine' 
                        ? 'text-green-400 line-through' 
                        : 'text-white'
                    }`}>
                      {objectif.titre}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      objectif.statut === 'termine'
                        ? 'bg-green-600 text-white'
                        : objectif.statut === 'en_cours'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-600 text-white'
                    }`}>
                      {objectif.statut.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Budget:</span>
                      <span className="text-white">
                        {objectif.budget_actuel}€ / {objectif.budget_total}€
                      </span>
                    </div>
                    <ProgressBar 
                      progress={progression}
                      className={objectif.statut === 'termine' ? 'opacity-75' : ''}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
