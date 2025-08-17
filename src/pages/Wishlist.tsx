
import React, { useState, useEffect } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, Heart, ExternalLink, ShoppingCart } from 'lucide-react'
import WishlistModal from '../components/WishlistModal'

interface WishlistItem {
  _id: string
  nom: string
  description: string
  prix: number
  lien?: string
  image?: string
  priorite: string
  statut: string
  categorie?: string
}

const Wishlist: React.FC = () => {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null)
  const [filterStatus, setFilterStatus] = useState('tous')

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    try {
      const { list } = await lumi.entities.wishlist.list()
      setItems(list || [])
    } catch (error) {
      console.error('Erreur lors du chargement de la wishlist:', error)
      toast.error('Erreur lors du chargement de la wishlist')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) return

    try {
      await lumi.entities.wishlist.delete(id)
      await fetchWishlist()
      toast.success('Article supprimé avec succès')
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const handleToggleStatus = async (item: WishlistItem) => {
    const newStatus = item.statut === 'achete' ? 'souhaite' : 'achete'
    
    try {
      await lumi.entities.wishlist.update(item._id, {
        statut: newStatus,
        updatedAt: new Date().toISOString()
      })
      await fetchWishlist()
      toast.success(`Article marqué comme ${newStatus}`)
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const handleEdit = (item: WishlistItem) => {
    setEditingItem(item)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingItem(null)
  }

  const handleSaveItem = async () => {
    await fetchWishlist()
    handleCloseModal()
  }

  const filteredItems = items.filter(item => {
    if (filterStatus === 'tous') return true
    return item.statut === filterStatus
  })

  const totalValue = items.reduce((sum, item) => sum + item.prix, 0)
  const purchasedValue = items
    .filter(item => item.statut === 'achete')
    .reduce((sum, item) => sum + item.prix, 0)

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
            Ma Wishlist
          </h1>
          <p className="text-gray-400 mt-2">
            Gérez vos envies et suivez vos achats
          </p>
        </div>
        
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-purple-500/25"
        >
          <Plus className="h-5 w-5" />
          <span>Ajouter un article</span>
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total articles</p>
              <p className="text-3xl font-bold text-white">{items.length}</p>
            </div>
            <Heart className="h-12 w-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Valeur totale</p>
              <p className="text-3xl font-bold text-purple-400">{totalValue.toFixed(2)}€</p>
            </div>
            <ShoppingCart className="h-12 w-12 text-purple-400" />
          </div>
        </div>

        <div className="bg-gray-900 border border-purple-600 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Déjà acheté</p>
              <p className="text-3xl font-bold text-green-400">{purchasedValue.toFixed(2)}€</p>
            </div>
            <ShoppingCart className="h-12 w-12 text-green-400" />
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex space-x-4">
        {[
          { key: 'tous', label: 'Tous' },
          { key: 'souhaite', label: 'Souhaités' },
          { key: 'achete', label: 'Achetés' },
          { key: 'abandonne', label: 'Abandonnés' }
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilterStatus(key)}
            className={`px-4 py-2 rounded-lg transition-all ${
              filterStatus === key
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="h-24 w-24 text-gray-600 mx-auto mb-6" />
          <h3 className="text-2xl font-semibold text-gray-300 mb-4">
            {filterStatus === 'tous' 
              ? 'Votre wishlist est vide' 
              : `Aucun article ${filterStatus}`}
          </h3>
          <p className="text-gray-500 mb-8">
            Ajoutez vos envies pour ne rien oublier !
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg transition-all duration-200"
          >
            Ajouter mon premier article
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className={`bg-gray-900 border rounded-xl overflow-hidden transition-all duration-200 hover:shadow-xl ${
                item.statut === 'achete'
                  ? 'border-green-500 bg-green-900/20 hover:shadow-green-500/20'
                  : item.statut === 'abandonne'
                  ? 'border-red-500 bg-red-900/20 hover:shadow-red-500/20'
                  : 'border-purple-600 hover:shadow-purple-500/20'
              }`}
            >
              {item.image && (
                <div className="h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.nom}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className={`text-lg font-bold mb-2 ${
                      item.statut === 'achete' 
                        ? 'text-green-400 line-through' 
                        : item.statut === 'abandonne'
                        ? 'text-red-400 line-through'
                        : 'text-white'
                    }`}>
                      {item.nom}
                    </h3>
                    {item.description && (
                      <p className="text-gray-400 text-sm mb-2">
                        {item.description}
                      </p>
                    )}
                    <p className="text-2xl font-bold text-purple-400">
                      {item.prix.toFixed(2)}€
                    </p>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleToggleStatus(item)}
                      className={`p-2 rounded-lg transition-all ${
                        item.statut === 'achete'
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      }`}
                      title={item.statut === 'achete' ? 'Marquer comme souhaité' : 'Marquer comme acheté'}
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-all"
                      title="Modifier"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all"
                      title="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.priorite === 'haute'
                        ? 'bg-red-600 text-white'
                        : item.priorite === 'moyenne'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-600 text-white'
                    }`}>
                      Priorité {item.priorite}
                    </span>
                    
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.statut === 'achete'
                        ? 'bg-green-600 text-white'
                        : item.statut === 'abandonne'
                        ? 'bg-red-600 text-white'
                        : 'bg-purple-600 text-white'
                    }`}>
                      {item.statut === 'achete' ? 'Acheté' : item.statut === 'abandonne' ? 'Abandonné' : 'Souhaité'}
                    </span>
                  </div>

                  {item.categorie && (
                    <div className="text-sm text-gray-400">
                      <span className="font-medium">Catégorie:</span> {item.categorie}
                    </div>
                  )}

                  {item.lien && (
                    <a
                      href={item.lien}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-purple-400 hover:text-purple-300 text-sm transition-all"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Voir le produit</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <WishlistModal
          item={editingItem}
          onClose={handleCloseModal}
          onSave={handleSaveItem}
        />
      )}
    </div>
  )
}

export default Wishlist
