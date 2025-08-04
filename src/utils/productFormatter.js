function formatProduct(product) {
    return {
        _id: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
        salePrice: product.salePrice,
        images: product.images,
        category: product.categoryId?.name || product.categoryId,
        tags: Array.isArray(product.tags) && typeof product.tags[0] === 'object'
            ? product.tags.map(tag => tag.name)
            : product.tags,
        specifications: product.specifications,
        stock: product.stock,
        approvalStatus: product.approvalStatus,
        isActive: product.isActive,
        averageRating: product.averageRating
    };
}

module.exports = { formatProduct };
