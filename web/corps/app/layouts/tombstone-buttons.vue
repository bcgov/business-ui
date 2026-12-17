<template>
  <!-- The pay tombstone buttons layout without the fee summary column. -->
  <ConnectLayout>
    <template #header>
      <ConnectHeaderAuth />
    </template>
    <template #bottomHeaders>
      <ConnectTombstone />
    </template>
    <slot />
    <template #topFooters>
      <ConnectButtonControlWrapper class="px-2 sm:px-4" />
    </template>
  </ConnectLayout>
</template>
