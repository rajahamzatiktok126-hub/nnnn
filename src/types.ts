export interface Car {
  id: string;
  name: string;
  brand: string;
  year: number;
  price: string;
  specs: {
    hp: number;
    topSpeed: string;
    acceleration: string;
    range?: string;
  };
  category: 'Sports' | 'Luxury' | 'SUV' | 'Electric';
  description: string;
  imageUrl: string;
  features: string[];
}
