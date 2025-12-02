/**
 * Decision tree abstraction for agent reasoning
 */

/**
 * Generic decision tree interface
 * @template Input - The input data type for classification
 * @template Output - The output classification type
 */
export interface DecisionTree<Input, Output> {
  /**
   * Classify an input using the decision tree
   * @param input - The input data to classify
   * @returns The classification result
   */
  classify(input: Input): Output;
}

/**
 * Decision tree node structure for rule-based trees
 */
export interface DecisionNode<Input, Output> {
  /**
   * Predicate function that determines if this node matches
   */
  predicate: (input: Input) => boolean;
  
  /**
   * Label/classification if this is a leaf node
   */
  label?: Output;
  
  /**
   * Child nodes to evaluate if predicate matches
   */
  children?: DecisionNode<Input, Output>[];
  
  /**
   * Description for logging/debugging
   */
  description?: string;
}

/**
 * Reusable rule-based decision tree implementation
 * @template Input - The input data type
 * @template Output - The output classification type
 */
export class RuleDecisionTree<Input, Output> implements DecisionTree<Input, Output> {
  private readonly root: DecisionNode<Input, Output>;
  private readonly defaultOutput: Output;

  constructor(root: DecisionNode<Input, Output>, defaultOutput: Output) {
    this.root = root;
    this.defaultOutput = defaultOutput;
  }

  classify(input: Input): Output {
    const result = this.traverse(this.root, input);
    return result !== null ? result : this.defaultOutput;
  }

  private traverse(node: DecisionNode<Input, Output>, input: Input): Output | null {
    if (!node.predicate(input)) {
      return null; // Predicate didn't match, signal to try next sibling
    }

    // If this is a leaf node, return its label
    if (node.label !== undefined) {
      return node.label;
    }

    // Otherwise, traverse children
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        const result = this.traverse(child, input);
        if (result !== null) {
          return result;
        }
      }
    }

    return null; // No matching child found
  }
}

