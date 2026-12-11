export type FlankDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse'

/** One of the three regions. Same shape as vue-mobius `Flex` child config. */
export interface FlankLayoutItem {
  visible?: boolean
  style?:
    | string
    | Record<string, string | number | undefined>
    | Array<string | Record<string, string | number | undefined>>
  class?: string | Record<string, boolean> | Array<string | Record<string, boolean>>
}

export interface FlankLayoutProps {
  direction?: FlankDirection
  start?: FlankLayoutItem
  main?: FlankLayoutItem
  end?: FlankLayoutItem
}
