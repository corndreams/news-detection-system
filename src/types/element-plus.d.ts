declare module '@element-plus/icons-vue' {
  import { Component } from 'vue'
  export const Timer: Component
  export const Setting: Component
  export const Message: Component
  export const Plus: Component
  export const Lock: Component
  export const Loading: Component
  export const User: Component
  export const Search: Component
  export const Upload: Component
  export const Warning: Component
  export const CircleCheckFilled: Component
  export const ArrowDown: Component
}

declare module 'element-plus' {
  import { Component } from 'vue'
  import { Plugin } from 'vue'
  export const ElMessage: any
  export const ElButton: Component
  export const ElInput: Component
  export const ElSelect: Component
  export const ElOption: Component
  export const ElUpload: Component
  export const ElIcon: Component
  export const ElLink: Component
  export const ElDialog: Component
  export const ElForm: Component
  export const ElFormItem: Component
  export const ElCheckbox: Component
  export const ElInputGroup: Component
  export const ElInputGroupAppend: Component
  export const ElDropdown: Component
  export const ElDropdownMenu: Component
  export const ElDropdownItem: Component
  const ElementPlus: Plugin
  export default ElementPlus
} 