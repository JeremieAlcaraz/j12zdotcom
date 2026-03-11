export interface ArticleSection {
  id: string;
  title: string;
}

export interface ProductProps {
  name: string;
  description: string;
  price: string;
  image: string;
}

export interface StatProps {
  value: string;
  label: string;
}

export interface TableRow {
  feature: string;
  oldWay: string;
  newWay: string;
}
