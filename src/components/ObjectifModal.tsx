
import React, { useState, useEffect } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'
import { X, Target, DollarSign, Calendar, Flag } from 'lucide-react'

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

interface ObjectifModalProps {
  objectif?: Objectif | null
  onClose: () => void
  onSave: () => void
}

const ObjectifModal: React.FC<ObjectifModalProps> = ({ objectif, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    budget_total: 0,
    budget_actuel: 0,
    priorite: 'moyenne',
    date_limite: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (objectif) {
      setFormData({
        titre: objectif.titre,
        description: objectif.description,
        budget_total: objectif.budget_total,
        budget_actuel: objectif.budget_actuel,
        priorite: objectif.priorite,
        date_limite: objectif.date_limite ? objectif.date_limite.split('T')[0] : ''
      })
    }
  }, [objectif])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const objectifData = {
        ...formData,
        budget_total: Number(formData.budget_total),
        budget_actuel: Number(formData.budget_actuel),
        date_limite: formData.date_limite ? new Date(formData.date_limite).toISOString() : undefined,
        updatedAt: new Date().toISOString()
      }

      if (objectif) {
        await lumi.entities.objectifs.update(objectif._id, objectifData)
        toast.success('Objectif mis à jour avec succès')
      } else {
        await lumi.entities.objectifs.create({
          ...objectifData,
          statut: 'en_cours',
          creator: 'user1',
          createdAt: new Date().toISOString()
        })
        toast.success('Objectif créé avec succès')
      }

      onSave()
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 border border-purple-600 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <Target className="h-6 w-6 text-purple-500 mr-2" />
            {objectif ? 'Modifier l\'objectif' : 'Nouvel objectif'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-all"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Titre de l'objectif *
            </label>
            <input
              type="text"
              required
              value={formData.titre}
              onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              placeholder="Ex: Voyage au Japon"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              placeholder="Décrivez votre objectif..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                <DollarSign className="h-4 w-4 mr-1" />
                Budget total *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.budget_total}
                onChange={(e) => setFormData({ ...formData, budget_total: parseFloat(e.target.value) || 0 })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Budget actuel
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.budget_actuel}
                onChange={(e) => setFormData({ ...formData, budget_actuel: parseFloat(e.target.value) || 0 })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                <Flag className="h-4 w-4 mr-1" />
                Priorité
              </label>
              <select
                value={formData.priorite}
                onChange={(e) => setFormData({ ...formData, priorite: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="basse">Basse</option>
                <option value="moyenne">Moyenne</option>
                <option value="haute">Haute</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                Date limite
              </label>
              <input
                type="date"
                value={formData.date_limite}
                onChange={(e) => setFormData({ ...formData, date_limite: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded-lg transition-all"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? 'Sauvegarde...' : objectif ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ObjectifModal
