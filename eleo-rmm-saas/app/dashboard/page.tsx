import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, Download, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import { formatMinutesToHours, formatCurrency } from '@/lib/constants'

export default async function DashboardPage() {
  const stats = {
    totalWorkstations: 10,
    minutesAllocated: 600,
    minutesUsed: 345,
    minutesRemaining: 255,
    overageMinutes: 0,
    overageAmount: 0,
    currentPeriod: '2026-06'
  }

  const recentSessions = [
    {
      id: '1',
      workstation_name: 'PC-COMPTABILITE',
      actual_duration_minutes: 25,
      billed_duration_minutes: 30,
      description: 'Installation mise à jour Windows',
      technician_name: 'Jean Dupont',
      started_at: '2026-06-07T14:30:00Z'
    },
    {
      id: '2',
      workstation_name: 'PC-DIRECTION',
      actual_duration_minutes: 12,
      billed_duration_minutes: 15,
      description: 'Configuration imprimante réseau',
      technician_name: 'Marie Martin',
      started_at: '2026-06-06T10:15:00Z'
    }
  ]

  const usagePercentage = (stats.minutesUsed / stats.minutesAllocated) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Télécharger Agent
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Période actuelle : {stats.currentPeriod}
          </h2>
          <p className="text-gray-600">
            Vos crédits de support pour le mois en cours
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Postes Actifs</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWorkstations}</div>
              <p className="text-xs text-gray-500 mt-1">
                {formatMinutesToHours(stats.minutesAllocated)} de support inclus
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Temps Utilisé</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMinutesToHours(stats.minutesUsed)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {usagePercentage.toFixed(0)}% du forfait
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Temps Restant</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatMinutesToHours(stats.minutesRemaining)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Disponible ce mois
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hors Forfait</CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.overageAmount)}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formatMinutesToHours(stats.overageMinutes)} supplémentaires
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Utilisation du Forfait</CardTitle>
            <CardDescription>
              Suivi de votre consommation mensuelle
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Progression</span>
                <span className="font-medium">{usagePercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    usagePercentage > 90
                      ? 'bg-red-600'
                      : usagePercentage > 75
                      ? 'bg-orange-500'
                      : 'bg-blue-600'
                  }`}
                  style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>{formatMinutesToHours(stats.minutesUsed)} utilisé</span>
                <span>{formatMinutesToHours(stats.minutesAllocated)} total</span>
              </div>
            </div>

            {usagePercentage > 90 && (
              <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-900">
                      Attention : Forfait bientôt épuisé
                    </p>
                    <p className="text-sm text-orange-700 mt-1">
                      Il vous reste {formatMinutesToHours(stats.minutesRemaining)} de support. 
                      Au-delà, le tarif hors-forfait de 65€ HT/heure s'appliquera.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sessions de Support Récentes</CardTitle>
            <CardDescription>
              Historique de vos interventions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">
                        {session.workstation_name}
                      </span>
                      <Badge variant="secondary">
                        {formatMinutesToHours(session.billed_duration_minutes)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      {session.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Technicien: {session.technician_name}</span>
                      <span>
                        {new Date(session.started_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      Durée réelle: {formatMinutesToHours(session.actual_duration_minutes)}
                    </div>
                    <div className="text-xs text-gray-500">
                      Facturé: {formatMinutesToHours(session.billed_duration_minutes)}
                    </div>
                  </div>
                </div>
              ))}

              {recentSessions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>Aucune session de support pour le moment</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
