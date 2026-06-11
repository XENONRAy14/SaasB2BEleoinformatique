import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, Shield, Clock, TrendingUp, Zap, Users } from 'lucide-react'
import { SUBSCRIPTION_PLANS, formatCurrency } from '@/lib/constants'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">Eleo RMM</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-gray-600 hover:text-gray-900">Fonctionnalités</Link>
            <Link href="#pricing" className="text-gray-600 hover:text-gray-900">Tarifs</Link>
            <Link href="#contact" className="text-gray-600 hover:text-gray-900">Contact</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Connexion</Button>
            </Link>
            <Link href="/signup">
              <Button>Commencer</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-4" variant="secondary">
            Solution RMM pour PME
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Supervision et Support Informatique Simplifiés
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Gérez votre parc informatique avec notre solution RMM tout-en-un. 
            Support inclus, facturation transparente, et agent Action1 intégré.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Démarrer maintenant
              </Button>
            </Link>
            <Link href="#pricing">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Voir les tarifs
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section id="features" className="container mx-auto px-4 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Tout ce dont vous avez besoin
            </h2>
            <p className="text-xl text-gray-600">
              Une solution complète pour la gestion de votre infrastructure IT
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Zap className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Déploiement Rapide</CardTitle>
                <CardDescription>
                  Agent Action1 déployable en quelques clics sur tous vos postes
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Clock className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Support Inclus</CardTitle>
                <CardDescription>
                  1 heure de support par poste par mois, mutualisée au niveau entreprise
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Facturation Transparente</CardTitle>
                <CardDescription>
                  Tarification claire avec règle des 15 minutes et pas de mauvaise surprise
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Sécurisé</CardTitle>
                <CardDescription>
                  Données hébergées en France avec chiffrement de bout en bout
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Multi-utilisateurs</CardTitle>
                <CardDescription>
                  Gérez les accès de votre équipe avec des rôles personnalisés
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Check className="h-10 w-10 text-blue-600 mb-2" />
                <CardTitle>Suivi en Temps Réel</CardTitle>
                <CardDescription>
                  Dashboard complet pour suivre vos crédits et historique de support
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Tarifs Simples et Transparents
            </h2>
            <p className="text-xl text-gray-600">
              Choisissez la formule adaptée à vos besoins
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <Card key={plan.type} className={plan.type === 'with_commitment' ? 'border-blue-600 border-2' : ''}>
                <CardHeader>
                  {plan.type === 'with_commitment' && (
                    <Badge className="w-fit mb-2">Recommandé</Badge>
                  )}
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-gray-900">
                      {formatCurrency(plan.pricePerWorkstation)}
                    </span>
                    <span className="text-gray-600">/poste/mois</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="block mt-6">
                    <Button className="w-full" variant={plan.type === 'with_commitment' ? 'default' : 'outline'}>
                      Choisir cette formule
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Card className="max-w-2xl mx-auto bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Déplacements sur site disponibles
                </h3>
                <p className="text-gray-700">
                  Zone Aix-en-Provence / Marseille : de 50€ à 95€ selon la zone
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-20 bg-blue-600 text-white rounded-2xl my-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Prêt à simplifier votre gestion IT ?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Rejoignez les entreprises qui font confiance à Eleo Informatique
          </p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
              Commencer gratuitement
            </Button>
          </Link>
        </div>
      </section>

      <footer id="contact" className="border-t bg-gray-50">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-6 w-6 text-blue-600" />
                <span className="text-xl font-bold text-gray-900">Eleo Informatique</span>
              </div>
              <p className="text-gray-600">
                Solution RMM professionnelle pour PME
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-600">
                <li>Marseille / Aix-en-Provence</li>
                <li>contact@eleo-informatique.fr</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Liens</h3>
              <ul className="space-y-2">
                <li><Link href="/login" className="text-gray-600 hover:text-gray-900">Connexion</Link></li>
                <li><Link href="/signup" className="text-gray-600 hover:text-gray-900">Inscription</Link></li>
                <li><Link href="/dashboard" className="text-gray-600 hover:text-gray-900">Dashboard</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-gray-600">
            <p>&copy; {new Date().getFullYear()} Eleo Informatique. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
