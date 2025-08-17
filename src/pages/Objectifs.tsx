
import React, { useState, useEffect } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, CheckCircle, Target, DollarSign } from 'lucide-react'
import ProgressBar from '../components/ProgressBar'
import ObjectifModal from '../components/ObjectifModal'

interface Objectif {
  _id: string
  titre: string
  description: string
  budget_total: number
  budget_actuel: number
  statut: string
  priorite: string
  date_limite?: string
}

const Objectifs: React.FC = () => {
  const [objectifs, setObjectifs] = useState<Objectif[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingObjectif, setEditingObjectif] = useState<Objectif | null>(null)

  useEffect(() => {
    fetchObjectifs()
  }, [])

  const fetchObjectifs = async () => {
    try {
      const { list } = await lumi.entities.objectifs.list()
      setObjectifs(list || [])
    } catch (error) {
      console.error('Erreur lors du chargement des objectifs:', error)
      toast.error('Erreur lors du chargement des objectifs')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet objectif ?')) return

    try {
      await lumi.entities.objectifs.delete(id)
      await fetchObjectifs()
      toast.success('Objectif supprimé avec succès')
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const handleToggleStatus = async (objectif: Objectif) => {
    const newStatus = objectif.statut === 'termine' ? 'en_cours' : 'termine'
    
    try {
      await lumi.entities.objectifs.update(objectif._id, {
        statut: newStatus,
        updatedAt: new Date().toISOString()
      })
      await fetchObjectifs()
      toast.success(`Objectif marqué comme ${newStatus.replace('_', ' ')}`)
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const handleEdit = (objectif: Objectif) => {
    setEditingObjectif(objectif)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingObjectif(null)
  }

  const handleSaveObjectif = async () => {
    await fetchObjectifs()
    handleCloseModal()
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
            Mes Objectifs
          </h1>
          <p className="text-gray-400 mt-2">
            Gérez vos objectifs et suivez vos progrès
          </p>
        </div>
        
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-purple-500/25"
        >
          <Plus className="h-5 w-5" />
          <span>Nouvel Objectif</span>
        </button>
      </div>

      {objectifs.length === 0 ? (
        <div className="text-center py-16">
          <Target className="h-24 w-24 text-gray-600 mx-auto mb-6" />
          <h3 className="text-2xl font-semibold text-gray-300 mb-4">
            Aucun objectif pour le moment
          </h3>
          <p className="text-gray-500 mb-8">
            Créez votre premier objectif pour commencer à suivre vos progrès
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg transition-all duration-200"
          >
            Créer mon premier objectif
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {objectifs.map((objectif) => {
            const progression = objectif.budget_total > 0 
              ? (objectif.budget_actuel / objectif.budget_total) * 100 
              : 0

            return (
              <div
                key={objectif._id}
                className={`bg-gray-900 border rounded-xl p-6 transition-all duration-200 hover:shadow-xl ${
                  objectif.statut === 'termine'
                    ? 'border-green-500 bg-green-900/20 hover:shadow-green-500/20'
                    : 'border-purple-600 hover:shadow-purple-500/20'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className={`text-xl font-bold mb-2 ${
                      objectif.statut === 'termine' 
                        ? 'text-green-400 line-through' 
                        : 'text-white'
                    }`}>
                      {objectif.titre}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {objectif.description}
                    </p>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleToggleStatus(objectif)}
                      className={`p-2 rounded-lg transition-all ${
                        objectif.statut === 'termine'
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      }`}
                      title={objectif.statut === 'termine' ? 'Marquer comme en cours' : 'Marquer comme terminé'}
                    >
                      <CheckCircle className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleEdit(objectif)}
                      className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-all"
                      title="Modifier"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(objectif._id)}
                      className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      objectif.priorite === 'haute'
                        ? 'bg-red-600 text-white'
                        : objectif.priorite === 'moyenne'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-600 text-white'
                    }`}>
                      Priorité {objectif.priorite}
                    </span>
                    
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

                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-5 w-5 text-purple-400" />
                        <span className="text-gray-300 font-medium">Budget</span>
                      </div>
                      <span className="text-white font-bold">
                        {objectif.budget_actuel}€ / {objectif.budget_total}€
                      </span>
                    </div>
                    
                    <ProgressBar 
                      progress={progression}
                      className={objectif.statut === 'termine' ? 'opacity-75' : ''}
                    />
                  </div>

                  {objectif.date_limite && (
                    <div className="text-sm text-gray-400">
                      <span className="font-medium">Échéance:</span> {' '}
                      {new Date(objectif.date_limite).toLocaleDateString('fr-FR')}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <ObjectifModal
          objectif={editingObjectif}
          onClose={handleCloseModal}
          onSave={handleSaveObjectif}
        />
      )}
    </div>
  )
}

export default Objectifs
