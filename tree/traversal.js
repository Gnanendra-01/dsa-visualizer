/**
 * Binary Tree Traversal Algorithms
 * 
 * Inorder Traversal: Left → Root → Right (gives sorted order for BST)
 * Preorder Traversal: Root → Left → Right (useful for creating copy of tree)
 * Postorder Traversal: Left → Right → Root (useful for deleting tree)
 */

// Note: The actual traversal methods are implemented in the TreeVisualizer class
// in the main script.js file. This file serves as documentation.

/**
 * Inorder Traversal Example:
 * Time Complexity: O(n)
 * Space Complexity: O(h) where h is height
 * 
 * function inorder(node) {
 *     if (node === null) return;
 *     inorder(node.left);
 *     visit(node);
 *     inorder(node.right);
 * }
 */

/**
 * Preorder Traversal Example:
 * Time Complexity: O(n)
 * Space Complexity: O(h) where h is height
 * 
 * function preorder(node) {
 *     if (node === null) return;
 *     visit(node);
 *     preorder(node.left);
 *     preorder(node.right);
 * }
 */

/**
 * Postorder Traversal Example:
 * Time Complexity: O(n)
 * Space Complexity: O(h) where h is height
 * 
 * function postorder(node) {
 *     if (node === null) return;
 *     postorder(node.left);
 *     postorder(node.right);
 *     visit(node);
 * }
 */
