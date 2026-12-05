UPDATE categories
SET img = '/catalog/categories/' || id || '.jpg'
WHERE id BETWEEN 1 AND 14
  AND img LIKE 'https://workintech-fe-ecommerce.onrender.com/assets/category-img/%';
