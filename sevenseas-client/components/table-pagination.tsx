import React from 'react'
import PaginantionDropdownComponent from './pagination-dropdown-component'
import { FaCaretLeft, FaCaretRight } from 'react-icons/fa6';

interface TablePaginationProps {
  itemsPerPage: string;
  setItemsPerPage: (value: string) => void;
  startingItem?: number;
  endingItem?: number;
  totalItems?: number;
}

const TablePagination: React.FC<TablePaginationProps> = ({ itemsPerPage, setItemsPerPage, startingItem, endingItem, totalItems }) => {
  return (
<div className='text-sm flex h-full w-full items-end lg:justify-end justify-center my-4 '>
                    <div className='  w-auto  gap-x-2  flex items-center justify-center '>

                        <div>
                            Rows Per Page:
                        </div>

                        <div>
                            <PaginantionDropdownComponent
                                label=''
                                options={[
                                    { value: '5', label: '5' },
                                    { value: '10', label: '10' },
                                    { value: '20', label: '20' },
                                ]}
                                selectedOption={itemsPerPage}
                                onSelect={(value) => setItemsPerPage(value)}

                            />
                        </div>

                        <div>
                            {startingItem}-{endingItem} of {totalItems}
                        </div>

                        <div className='flex gap-x-2 px-2'>
                            <FaCaretLeft className='cursor-pointer' />
                            <FaCaretRight className='cursor-pointer' />
                        </div>
                    </div>
                </div>
  )
}

export default TablePagination