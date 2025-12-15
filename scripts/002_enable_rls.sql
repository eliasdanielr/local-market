-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carrier_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Supplier profiles policies
CREATE POLICY "Anyone can view verified suppliers" ON public.supplier_profiles FOR SELECT USING (is_verified = true);
CREATE POLICY "Suppliers can view own profile" ON public.supplier_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Suppliers can update own profile" ON public.supplier_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Suppliers can insert own profile" ON public.supplier_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Carrier profiles policies
CREATE POLICY "Anyone can view verified carriers" ON public.carrier_profiles FOR SELECT USING (is_verified = true);
CREATE POLICY "Carriers can view own profile" ON public.carrier_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Carriers can update own profile" ON public.carrier_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Carriers can insert own profile" ON public.carrier_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Categories policies (public read)
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);

-- Products policies
CREATE POLICY "Anyone can view active products" ON public.products FOR SELECT USING (is_active = true);
CREATE POLICY "Suppliers can view own products" ON public.products FOR SELECT USING (auth.uid() = supplier_id);
CREATE POLICY "Suppliers can insert own products" ON public.products FOR INSERT WITH CHECK (auth.uid() = supplier_id);
CREATE POLICY "Suppliers can update own products" ON public.products FOR UPDATE USING (auth.uid() = supplier_id);
CREATE POLICY "Suppliers can delete own products" ON public.products FOR DELETE USING (auth.uid() = supplier_id);

-- Orders policies
CREATE POLICY "Customers can view own orders" ON public.orders FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Suppliers can view their orders" ON public.orders FOR SELECT USING (auth.uid() = supplier_id);
CREATE POLICY "Customers can create orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Suppliers can update their orders" ON public.orders FOR UPDATE USING (auth.uid() = supplier_id);

-- Order items policies
CREATE POLICY "Users can view order items for their orders" ON public.order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_items.order_id 
    AND (orders.customer_id = auth.uid() OR orders.supplier_id = auth.uid())
  )
);
CREATE POLICY "Customers can insert order items" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = order_items.order_id 
    AND orders.customer_id = auth.uid()
  )
);

-- Shipments policies
CREATE POLICY "Users can view shipments for their orders" ON public.shipments FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = shipments.order_id 
    AND (orders.customer_id = auth.uid() OR orders.supplier_id = auth.uid())
  ) OR auth.uid() = carrier_id
);
CREATE POLICY "Suppliers can create shipments" ON public.shipments FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders 
    WHERE orders.id = shipments.order_id 
    AND orders.supplier_id = auth.uid()
  )
);
CREATE POLICY "Carriers can update assigned shipments" ON public.shipments FOR UPDATE USING (auth.uid() = carrier_id);

-- Shipment tracking policies
CREATE POLICY "Users can view tracking for their shipments" ON public.shipment_tracking FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.shipments 
    JOIN public.orders ON orders.id = shipments.order_id
    WHERE shipments.id = shipment_tracking.shipment_id 
    AND (orders.customer_id = auth.uid() OR orders.supplier_id = auth.uid() OR shipments.carrier_id = auth.uid())
  )
);
CREATE POLICY "Carriers can insert tracking updates" ON public.shipment_tracking FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.shipments 
    WHERE shipments.id = shipment_tracking.shipment_id 
    AND shipments.carrier_id = auth.uid()
  )
);

-- Reviews policies
CREATE POLICY "Anyone can view reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews for their orders" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "System can insert notifications" ON public.notifications FOR INSERT WITH CHECK (true);
