from decimal import Decimal
from django.test import TestCase
from django.utils import timezone
from .models import Shop, Item, Purchase, Sale, MarketPriceObservation, PriceSuggestion


class ShopModelTest(TestCase):

    def setUp(self):
        self.shop = Shop.objects.create(
            name="Gash Abe Market",
            owner="Abebe Kebede",
            location="Addis Ababa"
        )
        self.item = Item.objects.create(
            shop=self.shop,
            name_am="ጤፍ",
            name_en="Teff",
            category="Grains",
            unit="kg",
            current_stock=100
        )

    def test_shop_and_item_creation(self):
        self.assertEqual(str(self.shop), "Gash Abe Market")
        self.assertEqual(self.item.name_en, "Teff")
        self.assertIsNone(self.item.last_cost_price)

    def test_purchase_auto_calculations_and_item_cost_update(self):
        purchase = Purchase.objects.create(
            item=self.item,
            quantity=10,
            cost_price=Decimal("120.50"),
            distributor_name="Supplier A"
        )
        # Check auto-calculated total_cost
        self.assertEqual(purchase.total_cost, Decimal("1205.00"))
        
        # Check item's last_cost_price was updated
        self.item.refresh_from_db()
        self.assertEqual(self.item.last_cost_price, Decimal("120.50"))

    def test_sale_auto_calculations_and_profit(self):
        # Create a purchase to set item.last_cost_price to 100.00
        Purchase.objects.create(
            item=self.item,
            quantity=20,
            cost_price=Decimal("100.00")
        )
        self.item.refresh_from_db()

        # Create a sale at sell_price of 130.00 for quantity 5
        sale = Sale.objects.create(
            item=self.item,
            quantity=5,
            sell_price=Decimal("130.00"),
            recorded_by="Cashier 1"
        )

        # Expected total_price = 5 * 130 = 650.00
        # Expected profit = 5 * (130 - 100) = 150.00
        self.assertEqual(sale.total_price, Decimal("650.00"))
        self.assertEqual(sale.profit, Decimal("150.00"))

    def test_market_price_observation_previous_price_and_direction(self):
        # 1st observation: 150.00
        obs1 = MarketPriceObservation.objects.create(
            item=self.item,
            observed_price=Decimal("150.00"),
            source="self"
        )
        self.assertIsNone(obs1.previous_price)
        self.assertEqual(obs1.direction, "same")

        # 2nd observation: 170.00 (Price went up)
        obs2 = MarketPriceObservation.objects.create(
            item=self.item,
            observed_price=Decimal("170.00"),
            source="peer"
        )
        self.assertEqual(obs2.previous_price, Decimal("150.00"))
        self.assertEqual(obs2.direction, "up")

        # 3rd observation: 160.00 (Price went down)
        obs3 = MarketPriceObservation.objects.create(
            item=self.item,
            observed_price=Decimal("160.00"),
            source="self"
        )
        self.assertEqual(obs3.previous_price, Decimal("170.00"))
        self.assertEqual(obs3.direction, "down")

    def test_price_suggestion_creation(self):
        suggestion = PriceSuggestion.objects.create(
            item=self.item,
            cost_price_used=Decimal("100.00"),
            market_price_used=Decimal("130.00"),
            target_margin=Decimal("0.20"),
            suggested_price=Decimal("125.00"),
            method="rule_based"
        )
        self.assertEqual(suggestion.suggested_price, Decimal("125.00"))
        self.assertEqual(suggestion.method, "rule_based")
