-- Create user_credits table to track credit balances
CREATE TABLE IF NOT EXISTS user_credits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  balance DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_purchased DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total_used DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);

-- Create credit_transactions table to track all credit movements
CREATE TABLE IF NOT EXISTS credit_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  type ENUM('purchase', 'generation', 'refund', 'admin_adjustment', 'bonus') NOT NULL,
  generation_type VARCHAR(50),
  description TEXT,
  balance_after DECIMAL(10, 2),
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_type (type),
  INDEX idx_created_at (created_at)
);

-- Create credit_packages table for predefined purchase options
CREATE TABLE IF NOT EXISTS credit_packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  credits DECIMAL(10, 2) NOT NULL,
  price_sar DECIMAL(10, 2) NOT NULL,
  discount_percentage INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_active (is_active)
);

-- Create credit_costs table to define generation costs
CREATE TABLE IF NOT EXISTS credit_costs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  generation_type VARCHAR(50) NOT NULL UNIQUE,
  model_name VARCHAR(100),
  cost_per_generation DECIMAL(10, 2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (generation_type)
);

-- Create credit_purchase_requests table for manual payment handling
CREATE TABLE IF NOT EXISTS credit_purchase_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  package_id INT,
  credits_requested DECIMAL(10, 2) NOT NULL,
  price_sar DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
  payment_method VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (package_id) REFERENCES credit_packages(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
);

-- Insert default credit costs
INSERT INTO credit_costs (generation_type, model_name, cost_per_generation, description) VALUES
('image_manus', 'Manus Image Generation', 10, 'Generate image using Manus built-in API'),
('image_fal_flux', 'Fal.ai FLUX Pro', 20, 'Generate high-quality image with FLUX Pro'),
('image_fal_sdxl', 'Fal.ai Stable Diffusion XL', 15, 'Generate image with SDXL'),
('video_runway', 'Runway Video Generation', 100, 'Generate video using Runway API'),
('video_fal_ltx', 'Fal.ai LTX Video', 150, 'Generate video with LTX Video model'),
('video_fal_mochi', 'Fal.ai Mochi 1', 120, 'Generate video with Mochi 1 model'),
('voice_transcription', 'Voice Transcription', 5, 'Transcribe audio to text'),
('chat_generation', 'AI Chat', 2, 'Chat message with AI assistant')
ON DUPLICATE KEY UPDATE cost_per_generation = VALUES(cost_per_generation);

-- Insert default credit packages
INSERT INTO credit_packages (name, credits, price_sar, discount_percentage, display_order) VALUES
('Starter Pack', 100, 49, 0, 1),
('Popular Pack', 500, 199, 5, 2),
('Professional Pack', 1000, 349, 10, 3),
('Enterprise Pack', 5000, 1499, 15, 4)
ON DUPLICATE KEY UPDATE price_sar = VALUES(price_sar);
