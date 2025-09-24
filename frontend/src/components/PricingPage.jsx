import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Check, Crown, Users, Zap, Star, Code, BarChart3, Layers } from 'lucide-react';

const PricingPage = ({ currentPlan, onUpgrade }) => {
  const [billingCycle, setBillingCycle] = useState('monthly');
  
  const pricingTiers = [
    {
      name: 'Free',
      price: 0,
      description: 'Perfect for getting started with content creation',
      features: [
        '10 captions/day',
        'Basic templates',
        'Standard hashtags',
        'Watermarked content'
      ],
      icon: <Zap className="h-6 w-6 text-blue-500" />,
      color: 'blue',
      popular: false
    },
    {
      name: 'Pro',
      price: 29,
      description: 'Ideal for creators and small businesses',
      features: [
        'Unlimited captions',
        'Advanced AI models',
        'Custom brand voice training',
        'Hashtag analytics',
        'Content calendar',
        'No watermarks',
        'Priority support'
      ],
      icon: <Crown className="h-6 w-6 text-orange-500" />,
      color: 'orange',
      popular: true
    },
    {
      name: 'Agency',
      price: 99,
      description: 'For teams and agencies managing multiple brands',
      features: [
        'Multiple brand profiles',
        'Team collaboration',
        'White-label option',
        'Analytics dashboard',
        'API access',
        'Custom integrations'
      ],
      icon: <Users className="h-6 w-6 text-purple-500" />,
      color: 'purple',
      popular: false
    }
  ];

  return (
    <div className="w-full py-12 space-y-10">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Choose Your Plan</h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Select the perfect plan for your content creation needs. Upgrade anytime as your requirements grow.
        </p>
        
        <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg mt-6">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              billingCycle === 'monthly' 
                ? 'bg-white shadow-sm text-gray-900' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              billingCycle === 'yearly' 
                ? 'bg-white shadow-sm text-gray-900' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Yearly
            <Badge variant="outline" className="ml-2 bg-green-50 text-green-700 border-green-200">
              Save 20%
            </Badge>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto px-4">
        {pricingTiers.map((tier) => {
          const price = billingCycle === 'yearly' && tier.price > 0 
            ? Math.round(tier.price * 0.8) 
            : tier.price;
            
          return (
            <Card 
              key={tier.name} 
              className={`relative ${
                tier.popular 
                  ? `border-2 border-${tier.color}-500 shadow-lg` 
                  : 'border border-gray-200'
              }`}
            >
              {tier.popular && (
                <div className={`absolute top-0 right-0 transform translate-x-1/4 -translate-y-1/2 bg-${tier.color}-500 text-white text-xs font-bold py-1 px-3 rounded-full`}>
                  Most Popular
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center justify-between">
                  {tier.icon}
                  <Badge variant={tier.name.toLowerCase() === currentPlan ? "default" : "outline"}>
                    {tier.name.toLowerCase() === currentPlan ? "Current" : ""}
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-bold mt-4">{tier.name}</CardTitle>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="flex items-baseline">
                  <span className="text-4xl font-extrabold">
                    {price === 0 ? 'Free' : `$${price}`}
                  </span>
                  {price > 0 && (
                    <span className="ml-2 text-gray-500">
                      /{billingCycle === 'monthly' ? 'month' : 'year'}
                    </span>
                  )}
                </div>
                
                <div className="space-y-3 pt-4">
                  {tier.features.map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <Check className={`h-5 w-5 mr-2 flex-shrink-0 text-${tier.color}-500`} />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
              
              <CardFooter>
                <Button 
                  className={`w-full ${
                    tier.name.toLowerCase() === currentPlan
                      ? 'bg-gray-100 text-gray-800 hover:bg-gray-200 cursor-default'
                      : tier.popular
                        ? `bg-${tier.color}-500 hover:bg-${tier.color}-600 text-white`
                        : 'bg-gray-900 hover:bg-gray-800 text-white'
                  }`}
                  onClick={() => tier.name.toLowerCase() !== currentPlan && onUpgrade(tier.name.toLowerCase())}
                  disabled={tier.name.toLowerCase() === currentPlan}
                >
                  {tier.name.toLowerCase() === currentPlan ? 'Current Plan' : 'Upgrade'}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="max-w-3xl mx-auto bg-gray-50 rounded-xl p-8 mt-12">
        <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-medium">Can I change plans later?</h3>
            <p className="text-gray-600 text-sm mt-1">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
          </div>
          <div>
            <h3 className="font-medium">How does the daily limit work?</h3>
            <p className="text-gray-600 text-sm mt-1">Free users can generate up to 10 captions per day. The count resets at midnight UTC.</p>
          </div>
          <div>
            <h3 className="font-medium">What payment methods do you accept?</h3>
            <p className="text-gray-600 text-sm mt-1">We accept all major credit cards and PayPal.</p>
          </div>
          <div>
            <h3 className="font-medium">Is there a refund policy?</h3>
            <p className="text-gray-600 text-sm mt-1">We offer a 14-day money-back guarantee if you're not satisfied with your subscription.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;